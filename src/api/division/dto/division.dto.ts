import { Type } from "class-transformer";
import {
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator";

class UserDto {
  @IsNotEmpty()
  @IsUUID()
  id: string;

  @IsNotEmpty()
  @IsBoolean()
  is_admin: boolean;
}
export class DivisionCreationDTO {
  @IsNotEmpty({ message: "Division name cannot be empty" })
  @IsString({ message: "Division name must be a valid string" })
  division_name: string;

  @IsOptional()
  @IsString({ message: "Division description must be a valid string" })
  division_description: string;

  @IsNotEmpty({ message: "Department cannot be empty" })
  @IsString()
  department: string;

  @IsOptional()
  @IsString()
  division_code: string;

  @IsNotEmpty({ message: "File type cannot be empty" })
  @IsString()
  file_type: string;

  @ArrayMinSize(1, { message: "At least one user must be provided" })
  @ValidateNested({ each: true })
  @Type(() => UserDto)
  users: UserDto[];
  
}


export class DivisionActiveOrInactveDto {

  @IsNotEmpty()
  @IsString()
  division_id: string;

}
