import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export class DepartmentCreationDTO {
  @IsNotEmpty({ message: "Department name cannot be empty" })
  @IsString({ message: "Department name must be a valid string" })
  department_name: string;

  @IsOptional()
  @IsString({ message: "Department description must be a valid string" })
  department_description: string;

  @IsOptional()
  @IsString({ message: "Enter a valid code" })
  code: string;

  @IsArray()
  @ArrayNotEmpty({ message: "No user have added" })
  @IsNumber({}, { each: true })
  userIds: number[];
}

export class DepartmentUpdateDTO {
  @IsString({ message: 'Team name must be a valid string' })
  @IsOptional()
  department_name: string;

  @IsOptional()
  @IsString({ message: 'Team description must be a valid string' })
  department_description: string;

  @IsOptional()
  @IsString({ message: "Enter a valid code" })
  code: string;

  @IsArray()
  @IsOptional()
  @IsNumber({}, { each: true })
  userIds: number[];
}
