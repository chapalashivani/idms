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
  @IsArray({ message: "Department must be an array" })
  @ArrayNotEmpty({ message: "Department cannot be empty" })
  departments: string[];

}

export class DivisionUpdateDTO {
  @IsString({ message: 'Division name must be a valid string' })
  @IsOptional()
  division_name: string;

  @IsOptional()
  @IsString({ message: 'Division description must be a valid string' })
  division_description: string;

}

