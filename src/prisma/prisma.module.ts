import { Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Module({
    providers: [PrismaService], //quais classes que vão ser injetadas, quais classes vão prover um serviço
    exports: [PrismaService] //quais os recursos que tenho aqui no modules que quero usar em outros modules
})
export class PrismaModule {}