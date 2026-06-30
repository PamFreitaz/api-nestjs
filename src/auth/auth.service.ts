import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { User } from "@prisma/client";
import { PrismaService } from "prisma/prisma.service";
import { AuthRegisterDTO } from "./dto/auth-register.dto";
import { UserService } from "user/user.service";
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {

    private issuer = 'login';
    private audience = 'users';

    constructor(
        private readonly jwtService: JwtService,
        private readonly prisma: PrismaService,
        private readonly userService: UserService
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
            throw new BadRequestException(e);
        }
    }

    isValidToken(token: string){
        try{
            this.checkToken(token);
            return true;
        }catch(e){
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
        if (!await bcrypt.compare(password, user.password)){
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

        //Para fazer ainda: enviar um e-mail...
        return true;
    }

    async reset(password: string, token: string) {

        //Para fazer: Validar o token...


        const id = 0; //Para fazer: pegar o id do usuário a partir do token...

        const user = await this.prisma.user.update({
            where: {
                id,
            },
            data: {
                password
            },
        });

        return this.createToken(user);
        ;
    }

    async register(data: AuthRegisterDTO) {

        const user = await this.userService.create(data);

        return this.createToken(user);

    }

}

