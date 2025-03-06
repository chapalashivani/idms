import { Type } from "class-transformer";
import {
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

  @IsOptional()
  @IsString()
  due_time: string;
}

export class DeleteStepDto {
  @IsNotEmpty()
  @IsString()
  step_id: string;
}

