import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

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

  @IsOptional()
  @IsString()
  file_type_id: string;
  
}

export class DivisionUpdateDTO {
  @IsString({ message: 'Division name must be a valid string' })
  @IsOptional()
  division_name: string;

  @IsOptional()
  @IsString({ message: 'Division description must be a valid string' })
  division_description: string;


  @IsOptional()
  @IsString()
  department: string;

  @IsOptional({ message: "Department Code cannot be empty" })
  @IsString()
  division_code: string;
}

export class DivisionActiveOrInactveDto {

  @IsNotEmpty()
  @IsString()
  division_id: string;

}

export class GetDivisionByDepartmentAndFileTypeDto {

  @IsNotEmpty()
  @IsString()
  department: string;

  @IsNotEmpty()
  @IsString()
  file_type: string;

}