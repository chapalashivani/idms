import { Type } from "class-transformer";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateTaskMasterDto {
  @IsNotEmpty()
  @IsString()
  task_name: string;

  @IsNotEmpty()
  @IsString()
  task_description: string;
}

export class DeleteTaskMasterDto {
  @IsNotEmpty()
  @IsString()
  id: string;
}

