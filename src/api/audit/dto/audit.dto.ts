import { IsArray, IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { AuditType } from "src/common/entities/audit.entity";

export class AuditCreationDTO {
  @IsString()
  @IsNotEmpty()
  action: string;

  @IsNotEmpty()
  @IsEnum(AuditType)
  audit_type: AuditType;
  
  @IsString()
  @IsNotEmpty()
  temp_id: string;

  @IsString()
  @IsNotEmpty()
  folder_name: string;

  @IsNumber()
  @IsOptional()
  page_count: number;

  @IsBoolean()
  @IsOptional()
  is_completed: boolean;

  @IsBoolean()
  @IsOptional()
  is_exception: boolean;

  @IsOptional()
  @IsString()
  file_number: string;
}

export class MailAuditCreationDTO{

  @IsString()
  @IsNotEmpty()
  mailId:string

  @IsString()
  @IsArray()
  @IsNotEmpty()
  receipents:string[]

  @IsString()
  @IsArray()
  @IsNotEmpty()
  bcc:string[]

  @IsString()
  @IsArray()
  @IsNotEmpty()
  cc:string[]


  @IsOptional()
  @IsString()
  file_number: string;

  @IsBoolean()
  @IsOptional()
  is_exception: boolean;

  @IsBoolean()
  @IsOptional()
  is_completed: boolean;

  @IsNumber()
  @IsOptional()
  page_count: number;

  @IsString()
  @IsNotEmpty()
  folder_name: string;

  @IsString()
  @IsNotEmpty()
  action: string;

}
