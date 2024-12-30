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
}

export class DepartmentUpdateDTO {
  @IsString({ message: 'Department name must be a valid string' })
  @IsOptional()
  department_name: string;

  @IsOptional()
  @IsString({ message: 'Department description must be a valid string' })
  department_description: string;

  @IsOptional()
  @IsString({ message: "Enter a valid code" })
  code: string;

}
