import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { User } from "@prisma/client";
import { PrismaService } from "prisma/prisma.service";
import { AuthRegisterDTO } from "./dto/auth-register.dto";
import { UserService } from "user/user.service";
import * as bcrypt from 'bcrypt';
import { MailerService } from "@nestjs-modules/mailer";
import { link } from "fs";

@Injectable()
export class AuthService {

    private issuer = 'login';
    private audience = 'users';

    constructor(
        private readonly jwtService: JwtService,
        private readonly prisma: PrismaService,
        private readonly userService: UserService,
        private readonly mailer: MailerService
    ) { }

    createToken(user: User) {
        return {
            accessToken: this.jwtService.sign({
                id: user.id,
                name: user.name,
                email: user.email
            }, {
                expiresIn: "7 days",
                subject: String(user.id),
                issuer: this.issuer,
                audience: this.audience,
            })
        }
    }

    checkToken(token: string) {
        try {
            const data = this.jwtService.verify(token, {
                issuer: this.issuer,
                audience: this.audience,
            });
            return data;
        } catch (e) {
            throw new BadRequestException('Token inválido ou expirado. Gerencie um novo token');
        }
    }

    isValidToken(token: string) {
        try {
            this.checkToken(token);
            return true;
        } catch (e) {
            return false;
        };
    }

    async login(email: string, password: string) {

        const user = await this.prisma.user.findFirst({
            where: {
                email
            }
        });

        if (!user) {
            throw new UnauthorizedException('E-mail ou senha incorretos');
        }

        //usando o bcrypt com o compare passando o dado (password) e o user.password porque é o que está criptografado. 
        // Essa função faz essa validação de comparar o hash do banco de dados com a senha
        if (!await bcrypt.compare(password, user.password)) {
            throw new UnauthorizedException('E-mail ou senha incorretos');
        }
        //se passar pelo if, consegue criar o token di usuario
        return this.createToken(user);
    }


    async forget(email: string) {

        const user = await this.prisma.user.findFirst({
            where: {
                email
            }
        });

        if (!user) {
            throw new UnauthorizedException('E-mail está incorretos');
        }

        const token = this.jwtService.sign({
            id: user.id,

        }, {
            expiresIn: "30 minutes",
            subject: String(user.id),
            issuer: 'forget',
            audience: 'users',
        });

        await this.mailer.sendMail({
            subject: 'Recuperação de senha',
            to: 'pamfreitaz86@gmail.com',
            template: 'forget',
            context: {
                name: user.name,
                token
            }
        });
    }
    //Declaração do método assíncrono que recebe a nova senha e o token enviado por e-mail
    async reset(password: string, token: string) {

        //Início do bloco de proteção. Se qualquer linha aqui dentro falhar ou der erro, o código pula direto para o 'catch' lá embaixo
        try {

            //Abre o token criptografado para ler o que tem dentro e valida se ele é legítimo e seguro
            const data: any = this.jwtService.verify(token, {
                issuer: 'forget', // Só aceita se o token foi gerado na rota 'forget' (recuperação de senha)
                audience: 'users', // Só aceita se o público-alvo desse token forem usuários comuns
            });

            // Validação de segurança: Tenta transformar o ID que veio dentro do token em número. Se o resultado NÃO for um número válido, gera o erro.
            if (isNaN(Number(data.id))) {
                throw new BadRequestException('Token inválido');
            }

            // Criptografia, Gera o 'salt', que é um tempero/aleatoriedade para deixar a criptografia única e segura
            const salt = await bcrypt.genSalt()

            //Criptografia, Transforma a nova senha digitada em texto puro em um "hash" embaralhado irreversível
            password = await bcrypt.hash(password, salt);

            //Banco de dados diz ao Prisma para ir na tabela 'user' e atualizar os dados
            const user = await this.prisma.user.update({
                where: {
                    id: Number(data.id), // Encontre o usuário cujo ID estava guardado de forma segura dentro do token
                },
                data: {
                    password // Substitua a senha antiga por essa nova senha que acabamos de criptografar
                },
            });

            //Já queo usuario redefiniu a senha com sucesso, gera um novo Token de Acesso para ele já entrar logado na aplicação
            return this.createToken(user);

        } catch (e) {
            // Se o token estiver expirado, corrompido ou o banco falhar, captura o erro e avisa a API passando a mensagem do problema
            throw new BadRequestException(e);
        }
    }




    async register(data: AuthRegisterDTO) {

        const user = await this.userService.create(data);

        return this.createToken(user);
    }

}

