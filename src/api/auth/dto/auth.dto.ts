
import {
    IsArray,
    IsBoolean,
    IsEmail,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
  } from "class-validator";

export class ForgotPasswordDto {
    @IsNotEmpty()
    @IsEmail()
    readonly email: string;
  }
  
  export class VerifyOtpDto {
    @IsNotEmpty()
    @IsEmail()
    readonly email: string;
  
    @IsNotEmpty()
    @IsString()
    otp: string;


    @IsNotEmpty()
    @IsString()
    time_zone: string;
  }
  
  export class SetPasswordDto {
    @IsNotEmpty()
    readonly password: string;
  }

  export class sendOtpDto {
    @IsNotEmpty()
    @IsString()
    readonly client: string;

    @IsNotEmpty()
    @IsString()
    readonly username: string;

    @IsNotEmpty()
    @IsString()
    readonly password: string;
  }

  export class ReSendOtpDto {
    @IsNotEmpty()
    @IsString()
    public username: string;
  }