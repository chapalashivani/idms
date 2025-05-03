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

}

export class DivisionUpdateDTO {
  @IsString({ message: 'Division name must be a valid string' })
  @IsOptional()
  division_name: string;

  @IsOptional()
  @IsString({ message: 'Division description must be a valid string' })
  division_description: string;

}

export class divisionUsersDto {
  @IsNotEmpty()
  division_id: string;

}
