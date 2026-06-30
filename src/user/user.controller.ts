import { Body, Controller, Delete, Get, Patch, Post, Put, UseGuards, UseInterceptors } from "@nestjs/common";
import { CreateUserDTO } from "./dto/create-user-dto";
import { UpdatePutUserDTO } from "./dto/update-put-user.dto";
import { UpdatePatchUserDTO } from "./dto/update-patch-user.dto";
import { UserService } from "./user.service";
import { LogInterceptor } from "interceptors/log.interceptor";
import { ParamId } from "decorators/param-id.decorator";
import { Roles } from "decorators/roles.decorator";
import { Role } from "enums/role.enum";
import { RoleGuard } from "guards/role.guard";
import { AuthGuard } from "guards/auth.guard";

//@Roles(Role.Admin)
@UseGuards(AuthGuard,RoleGuard)
@UseInterceptors(LogInterceptor) // UseInterceptors é usado para interceptar a requisição e a resposta, e fazer alguma coisa com elas, como logar o tempo de execução
@Controller('users')
export class UserController {

    constructor(private readonly userService: UserService) { }

    @Post()
    async create(@Body() data: CreateUserDTO) {
        return this.userService.create(data);
    }

    @Get()
    async read() {
        return this.userService.list();
    }

    @Get(':id')
    async readOne(@ParamId() id: number) {
        console.log({ id });
        return this.userService.readOne(id);
    }

    @Put(':id')
    async update(@Body() data: UpdatePutUserDTO, @ParamId() id: number) {
        return this.userService.update(id, data);
    }

    @Patch(':id')
    async updatepartial(@Body() data: UpdatePatchUserDTO, @ParamId() id: number) {
        return this.userService.updatePartial(id, data);
    }

    @Delete(':id')
    async delete(@ParamId() id: number) { //parseintpipe para converter o id que está como string para number, agora só funciona se for um número, tirei o parseimtpipe e usei o decorator params no lugar
        return this.userService.delete(id);
    }

}

