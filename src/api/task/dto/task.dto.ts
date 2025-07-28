import { Type } from "class-transformer";
import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString, IsArray, ArrayNotEmpty } from "class-validator";
import { PriorityType, StatusType } from "src/common/entities/task.entity";

export class CreateTaskDto {
  @IsOptional()
  @IsString()
  task_name: string;

  @IsNotEmpty()
  @IsString()
  file_type: string;

  @IsNotEmpty()
  @IsString()
  division: string;

  @IsNotEmpty()
  @IsString()
  folder: string;

  @IsNotEmpty()
  @IsString()
  root_id: string;

  @IsOptional()
  @IsString()
  file_number: string;

  @IsOptional()
  @IsString()
  sub_claim_number: string;

  @IsNotEmpty()
  @IsString()
  step: string;

  @IsNotEmpty()
  @IsEnum(PriorityType)
  priority: PriorityType;

  @IsOptional()
  @IsString()
  task_description: string

  @IsNotEmpty()
  @IsString()
  status: string;

  @IsNotEmpty()
  @IsString()
  due_date: string;

  @IsOptional()
  @IsBoolean()
  is_active: boolean;

  @IsOptional()
  @IsString()
  user?: string;

  @IsOptional()
  @IsString()
  assigned_to: string;

  @IsNotEmpty()
  @IsString()
  department: string;

  @IsOptional()
  @IsString()
  task_master: string

  @IsOptional()
  @IsArray()
  watchersId: string[];

  @IsOptional()
  @IsArray()
  linked_task_ids: string[];

  @IsOptional()
  @IsString()
  assigned_type: string;

  @IsOptional()
  @IsBoolean()
  is_temp: boolean;

}

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  task_name: string;

  @IsOptional()
  @IsString()
  folder: string;

  @IsOptional()
  @IsString()
  root_id: string;

  @IsOptional()
  @IsString()
  file_number: string;

  @IsOptional()
  @IsString()
  sub_claim_number: string;

  @IsOptional()
  @IsString()
  step: string;

  @IsOptional()
  @IsEnum(PriorityType)
  priority: PriorityType;

  @IsOptional()
  @IsString()
  task_description: string

  @IsOptional()
  status: string;

  @IsOptional()
  @IsString()
  due_date: string;

  @IsOptional()
  @IsBoolean()
  is_active: boolean;

  @IsOptional()
  @IsString()
  user?: string;

  @IsOptional()
  @IsString()
  assigned_to: string;

  @IsOptional()
  @IsString()
  department: string;

  @IsOptional()
  @IsBoolean()
  is_locked: boolean;

  @IsOptional()
  @IsString()
  task_master: string

  @IsOptional()
  @IsArray()
  watchersId: string[];

  @IsOptional()
  @IsArray()
  linked_task_ids: string[];

  @IsOptional()
  @IsString()
  division: string;

  @IsOptional()
  @IsString()
  assigned_type: string;

  @IsOptional()
  @IsString()
  file_type: string;

}

export class BulkUpdateTaskDto {
  @IsNotEmpty({ message: "task_ids should not be empty" })
  @IsArray({ message: "task_ids must be an array" })
  @ArrayNotEmpty({ message: "task_ids must not be an empty array" })
  task_ids: string[];

  @IsOptional()
  @IsEnum(PriorityType)
  priority: PriorityType;

  @IsOptional()
  @IsString()
  status: string;

  @IsOptional()
  @IsString()
  due_date: string;

  @IsOptional()
  @IsString()
  assigned_to: string;

  @IsOptional()
  @IsString()
  task_master: string;

  @IsOptional()
  @IsArray()
  watchersId: string[];

  @IsOptional()
  @IsArray()
  linked_task_ids: string[];
}

export class TaskReassignDto {
  @IsNotEmpty()
  @IsString()
  assigned_to: string;

}
