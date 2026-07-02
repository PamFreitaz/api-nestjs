import {APP_GUARD} from '@nestjs/core';
import { forwardRef, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from 'auth/auth.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { PugAdapter } from '@nestjs-modules/mailer/adapters/pug.adapter';

@Module({
  imports: [
    ConfigModule.forRoot(),
    ThrottlerModule.forRoot({ //throttler é um módulo do nestjs que serve para limitar o número de requisições que um usuário pode fazer em um determinado período de tempo, para evitar ataques de negação de serviço (DoS) e também para evitar que um usuário faça muitas requisições em um curto período de tempo, o que poderia sobrecarregar o servidor.
      ttl:60, //tempo de vida do cache, em segundos
      limit:100, //100 solicitações por minuto, se passar disso, ele vai bloquear a requisição
    }),
    forwardRef(() => UserModule ),
    forwardRef(() => AuthModule ),
    MailerModule.forRoot({
      transport: {
        host: 'smtp.ethereal.email',
        port: 587,
        auth: {
          user: 'lucas47@ethereal.email',
          pass: 'eCaEgFMJ7KG365gsCn',
        },
      },
      defaults: {
        from: '"No Reply" <noreply@example.com>',
      },
      template: {
        dir: __dirname + '/templates', //não sei se funciona assim
        adapter: new PugAdapter(),
      },
    }),
  
  ], //informações, modulos que quero importar



  controllers: [AppController],
  providers: [AppService, {
    provide: APP_GUARD, //guard é uma classe que implementa a interface CanActivate, que é usada para proteger rotas, ou seja, para verificar se o usuário tem permissão para acessar determinada rota, se não tiver, ele retorna um erro 403 (forbidden)
    useClass: ThrottlerGuard
  }],
  exports: [AppService],
})
export class AppModule {}
