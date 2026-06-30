import { INestApplication, Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit { // OnModuleInit abre a conexão com o banco de dados assim que é inicializado

    async onModuleInit() {
        await this.$connect();
    }

    async EnableShutdownHooks(app: INestApplication) { // EnableShutdownHooks é usado para fechar a conexão com o banco de dados quando o servidor é desligado
        this.$on('beforeExit', async () => {
            await app.close();
        });

    }
}