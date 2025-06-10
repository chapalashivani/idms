import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateLossTypeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  department: string;

  @IsString()
  @IsNotEmpty()
  folder_type: string;
}

export class EditLossTypeDto {

  @IsString()
  @IsOptional()
  name: string;

  @IsString()
  @IsOptional()
  code: string;

  @IsString()
  @IsOptional()
  department: string;

  @IsString()
  @IsOptional()
  folder_type: string;
}