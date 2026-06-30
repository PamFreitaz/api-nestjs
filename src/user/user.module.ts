import { forwardRef, MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { PrismaModule } from "prisma/prisma.module";
import { UserIdCheckMiddleware } from "middlewares/user-id-check.middleware";
import { AuthModule } from "auth/auth.module";

@Module({
    imports: [
        PrismaModule,
        forwardRef(() => AuthModule)], //informações, modulos que quero importar
    controllers: [UserController], //
    providers: [UserService], //quais classes que vão ser injetadas, quais classes vão prover um serviço
    exports: [UserService] //quais os recursos que tenho aqui no modules que quero usar em outros modules
})
export class UserModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(UserIdCheckMiddleware).forRoutes({
            path: 'users/:id',
            method: RequestMethod.ALL
        }); //aplica o middleware UserIdCheckMiddleware para todas as rotas que começam com 'users/:id'
    }

} 