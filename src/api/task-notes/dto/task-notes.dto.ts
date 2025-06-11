import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class TaskNotesDTO {
  
    @IsNotEmpty({ message: "notes name cannot be empty" })
    @IsString({ message: "notes must be a valid string" })
    notes: string;

    @IsNotEmpty()
    @IsString()
    task:string

    @IsOptional()
    @IsArray()
    mentioned_users: string[];
  
  }

  export class EditTaskNotesDto {
   
    @IsOptional()
    @IsString()
    task: string;

    @IsOptional()
    @IsString()
    notes: string;
  
    @IsOptional()
    @IsArray()
    mentioned_users: string[];
   
  }