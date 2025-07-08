import { Type } from "class-transformer";
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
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

}

export class DeleteStepDto {
    @IsNotEmpty({ message: "step should not be empty" })
    @IsArray({ message: "step must be an array" })
    @ArrayNotEmpty({ message: "step must not be an empty array"})
    step_ids:string[]
}


export class UpdateStepDto{
   @IsOptional()
   @IsString()
   step_name:string

   @IsOptional()
   @IsString()
   department:string

   @IsOptional()
   @IsString()
   division:string

}

