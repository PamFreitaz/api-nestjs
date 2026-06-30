import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { LogInterceptor } from 'interceptors/log.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //habilitando o CORS para a segurança
  app.enableCors({
   // aqui eu posso colocar o metodo que eu quero deixar ter acesso, a origim e várias outras proteções de domínio
   //  methods: ['GET']
  });

  app.useGlobalPipes(new ValidationPipe());

  //app.useGlobalInterceptors(new LogInterceptor()); // aqui ele faz com que o interceptor seja aplicado a todas as rotas da aplicação,
  // e não apenas a uma rota específica, é global em todas as rotas.

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
