import { IsEmail, IsInt, IsString, Length, Max, Min } from "class-validator"

export class RegisterDto {
    @IsString()
    @Length(3, 50)
    username: string

    @IsEmail()
    @Length(10, 200)
    email: string

    @IsString()
    @Length(8, 200)
    password: string

}

export class LoginDto {
    @IsEmail()
    @Length(10, 200)
    email: string

    @IsString()
    @Length(8, 200)
    password: string

}

export class VerifyDto {
    @IsEmail()
    @Length(10, 200)
    email: string

    @IsInt()
    @Min(100000)
    @Max(999999)
    otp: number
}
