import { BadRequestException, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

export class UserIdCheckMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        
        console.log('UserIdCheckMiddleware foi chamado', 'antes de executar o controller');

        if (isNaN(Number(req.params.id)) || Number(req.params.id) <= 0) {
            throw new BadRequestException('O id do usuário deve ser um número maior que zero');
        }

        console.log('UserIdCheckMiddleware foi chamado', 'depois de executar o controller');

        next();
    }

}
