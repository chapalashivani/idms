import { Type } from "class-transformer";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateTaskMasterDto {
  @IsNotEmpty()
  @IsString()
  task_name: string;

  @IsNotEmpty()
  @IsString()
  task_description: string;

  @IsNotEmpty()
  @IsString()
  division: string;
}

export class DeleteTaskMasterDto {
  @IsNotEmpty()
  @IsString()
  id: string;
}

export class UpdateTaskMasterDto {
  @IsNotEmpty()
  @IsString()
  task_name: string;

  @IsOptional()
  @IsString()
  task_description: string;

  @IsOptional()
  @IsString()
  division: string;
}

