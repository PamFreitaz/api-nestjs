import { Body, Controller, Post, UseGuards, UseInterceptors, UploadedFile, BadRequestException,
UploadedFiles, ParseFilePipe, FileTypeValidator, MaxFileSizeValidator } from "@nestjs/common";
import { AuthLoginDTO } from "./dto/auth-login.dto";
import { AuthRegisterDTO } from "./dto/auth-register.dto";
import { AuthForgetDTO } from "./dto/auth-forget.dto";
import { AuthResettDTO } from "./dto/auth-reset.dto";
import { UserService } from "user/user.service";
import { AuthService } from "./auth.service";
import { AuthGuard } from "guards/auth.guard";
import { User } from "decorators/user.decorator";
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { join } from "path";
import { FileService } from "file/file.service";

@Controller('auth')
export class AuthController {

    constructor(
        private readonly userService: UserService,
        private readonly authService: AuthService,
        private readonly fileService: FileService
    ) { }

    @Post('login')
    async login(@Body() { email, password }: AuthLoginDTO) {
        return this.authService.login(email, password)
    }


    @Post('register')
    async register(@Body() body: AuthRegisterDTO) {
        return this.authService.register(body);
    }


    @Post('forget')
    async forget(@Body() { email }: AuthForgetDTO) {
        return this.authService.forget(email);
    }


    @Post('reset')
    async reset(@Body() { password, token }: AuthResettDTO) {
        return this.authService.reset(password, token);
    }


    @UseGuards(AuthGuard)
    @Post('me')
    async me(@User() user) {
        return { user };
    }


    @UseInterceptors(FileInterceptor('file'))
    @UseGuards(AuthGuard)
    @Post('photo')
    async uploadPhoto(
        @User() user,
        @UploadedFile(new ParseFilePipe({ 
            validators: [
                new FileTypeValidator({fileType: 'image/jpeg'}), //aqui eu estou usando o ParseFilePipe para validar o arquivo enviado, e o FileTypeValidator para validar o tipo do arquivo, no caso, eu estou validando se o arquivo é uma imagem jpeg
                new MaxFileSizeValidator({maxSize: 1024 * 1024}) //aqui é o tamanho máximo da photo
          ]
        })) photo: Express.Multer.File) {

        const path = join(__dirname, '..', '..', 'storage', 'photos', `photo-${user.id}.jpeg`)

        try {
            await this.fileService.upload(photo, path);
        } catch (e) {
            throw new BadRequestException('Erro ao fazer upload da foto');
        }
        return { photo };
    }


    @UseInterceptors(FilesInterceptor('files'))//interceptor procura o campo enviado no body, chamado files, e quando detectar os arquivos, ele vai trazer todos os arquivos
    @UseGuards(AuthGuard)
    @Post('files')
    async uploadFiles(@User() user, @UploadedFiles() files: Express.Multer.File[]) { //UploadedFiles é um decorator que vai pegar todos os arquivos enviados no body, e vai colocar em um array de arquivos, e vai passar para a função uploadFiles
    }


    @UseInterceptors(FileFieldsInterceptor([{
        name: 'photo',
        maxCount: 1
    }, {
        name: 'documents',
        maxCount: 10
    }]))
    @UseGuards(AuthGuard) //não funciona no insomnia os documents, teria q fazer um arquivo html
    @Post('files-fields')
    async uploadFilesFields(@User() user, @UploadedFiles() files: {photo: Express.Multer.File, documents: Express.Multer.File[]}) { //UploadedFiles é um decorator que vai pegar todos os arquivos enviados no body, e vai colocar em um array de arquivos, e vai passar para a função uploadFiles
        return files;
    }

}