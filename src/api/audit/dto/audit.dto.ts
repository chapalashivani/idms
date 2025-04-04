import { IsEnum, IsNotEmpty, IsString } from "class-validator";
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
}
