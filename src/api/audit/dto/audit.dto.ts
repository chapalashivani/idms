import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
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

<<<<<<< exception
  @IsBoolean()
  @IsOptional()
  is_exception: boolean;
=======
  @IsOptional()
  @IsString()
  file_number: string;
>>>>>>> development
}
