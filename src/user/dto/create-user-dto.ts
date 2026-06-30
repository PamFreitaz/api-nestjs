import { IsDateString, IsEmail, IsEnum, IsOptional, IsString, IsStrongPassword } from "class-validator";
import { Role } from "enums/role.enum";

export class CreateUserDTO {

    @IsString()
    name: string;

    @IsOptional()
    @IsEmail()
    email: string;

    @IsStrongPassword({
        minLength: 6, // minimo de 6 caracteres
        minNumbers: 0, //quantidade de numeros necessarios
        minLowercase: 0, //quantidade de letras minusculas necessarias
        minUppercase: 0, //quantidade de letras maiusculas necessarias
        minSymbols: 0, //quantidade de simbolos necessarios
    })
    password: string;

    @IsOptional()
    @IsDateString()
    birthAt: string;

    @IsOptional()
    @IsEnum(Role)
    role: number;
}