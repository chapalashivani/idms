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

export class MailFileProcessingAuditCreationDTO {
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

  @IsString()
  @IsOptional()
  mail_id:string
}

export class MailAuditCreationDTO{

  @IsOptional()
  @IsEnum(AuditType)
  audit_type: AuditType;

  @IsString()
  @IsNotEmpty()
  mail_id:string

  @IsOptional()
  @IsArray()
  @IsOptional()
  recipients:string[]

  @IsOptional()
  @IsString()
  @IsOptional()
  sender:string

  @IsArray()
  @IsOptional()
  bcc:string[]

  @IsOptional()
  @IsArray()
  @IsOptional()
  cc:string[]

  @IsOptional()
  @IsString()
  file_number: string;

  @IsOptional()
  @IsString()
  @IsOptional()
  folder_name: string;

  @IsString()
  @IsOptional()
  action: string;

  @IsBoolean()
  @IsOptional()
  is_completed: boolean;

}
