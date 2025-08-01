import { Type } from "class-transformer";
import {
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

export class CreateStepDto {
  @IsNotEmpty()
  @IsString()
  step_name: string;

  @IsNotEmpty()
  @IsString()
  department: string;

  @IsNotEmpty()
  @IsString()
  division: string;

  @IsArray({message: 'Account must be an array'})
  @ArrayNotEmpty({ message: 'At least one user must be provided'})
  users: string;

}

export class DeleteStepDto {
    @IsNotEmpty({ message: "step should not be empty" })
    @IsArray({ message: "step must be an array" })
    @ArrayNotEmpty({ message: "step must not be an empty array"})
    step_ids:string[]
}


export class UpdateStepDto{
  //  @IsOptional()
  //  @IsString()
  //  step_name:string

  //  @IsOptional()
  //  @IsString()
  //  department:string

  //  @IsOptional()
  //  @IsString()
  //  division:string

  @IsArray({message: 'Account must be an array'})
  @ArrayNotEmpty({ message: 'At least one user must be provided'})
  users: string[];

}

