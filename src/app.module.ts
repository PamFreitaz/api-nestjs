import { forwardRef, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from 'auth/auth.module';

@Module({
  imports: [
    forwardRef(() => UserModule ),
    forwardRef(() => AuthModule )], //informações, modulos que quero importar
  controllers: [AppController],
  providers: [AppService],
  exports: [AppService],
})
export class AppModule {}
