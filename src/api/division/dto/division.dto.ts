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
  Validate,
  ValidateNested,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from "class-validator";

class UserDto {
  @IsNotEmpty()
  @IsUUID()
  id: string;

  @IsNotEmpty()
  @IsBoolean()
  is_admin: boolean;
}

@ValidatorConstraint({name:"AtleastOneAdmin",async:false})
class AtleastOneAdmin implements ValidatorConstraintInterface{
  validate(users:UserDto,args:ValidationArguments){
    if(!Array.isArray(users)) return false;
    return users.some(user=>user.is_admin===true)
  }
  defaultMessage(validationArguments?: ValidationArguments){
   return "At least one user must be set as admin "
  }
}
export class DivisionCreationDTO {
  @IsNotEmpty({ message: "Department name cannot be empty" })
  @IsString({ message: "Department name must be a valid string" })
  division_name: string;

  @IsOptional()
  @IsString({ message: "Department description must be a valid string" })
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
  @Validate(AtleastOneAdmin)
  users: UserDto[];

  @IsOptional()
  @IsBoolean()
  is_common:boolean
  
}

export class DivisionUpdateDTO {
  
  @ArrayMinSize(1, { message: "At least one user must be provided" })
  @ValidateNested({ each: true })
  @Type(() => UserDto)
  @Validate(AtleastOneAdmin)
  users: UserDto[];
  
}


export class DivisionActiveOrInactveDto {

  @IsNotEmpty()
  @IsString()
  division_id: string;

}

export class CheckUserDTO {
  @IsOptional()
  @IsString()
  division: string;

  @IsOptional()
  @IsString()
  step: string;

  @IsNotEmpty()
  @IsString()
  user: string;

  @IsNotEmpty()
  @IsString()
  type: string;
}