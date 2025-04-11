import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export class AccountDetailsDTO {
  @IsNotEmpty({ message: "account name cannot be empty" })
  @IsString({ message: "account name must be a valid string" })
  account_name: string;

  @IsNotEmpty({ message: "status cannot be empty" })
  @IsBoolean({ message: "lastname must be a valid string" })
  status: boolean;

  @IsNotEmpty({ message: "email cannot be empty" })
  @IsEmail({}, { message: "Invalid email format" })
  email: string;

  @IsNotEmpty({ message: "role cannot be empty" })
  @IsNumber()
  roleId: number;

  @IsNotEmpty({ message: "department cannot be empty" })
  departmentId: number;
}

export class EditAccountDTO {
  @IsOptional()
  @IsString({ message: "account name must be a valid string" })
  account_name: string;

  @IsOptional()
  @IsBoolean()
  is_active: boolean;


  @IsOptional()
  @IsArray({ message: "departmentIds must be an array of numbers" })
  @IsString({ each: true, message: "Each department ID must be a string" })
  departments: string[];

  @IsOptional()
  @IsBoolean()
  is_first_login: boolean;

}

export class EditFirstLoginDTO {
  @IsNotEmpty()
  @IsBoolean()
  is_first_login: boolean;

}


export class CreateAccountDto {
  @IsOptional()
  @IsString()
  account_name: string;

  @IsOptional()
  @IsString()
  user_name: string;

  @IsOptional()
  @IsEmail({}, { message: 'Invalid email' })
  email: string;

  @IsBoolean()
  @IsOptional()
  status: boolean;
}

export class UpdateActiveOrInactiveDto {

  @IsNotEmpty({ message: "id is required" })
  id: string;

  @IsNotEmpty()
  is_active: string;
}