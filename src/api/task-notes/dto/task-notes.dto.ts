import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class TaskNotesDTO {
  
    @IsNotEmpty({ message: "notes name cannot be empty" })
    @IsString({ message: "notes must be a valid string" })
    notes: string;

    @IsNotEmpty()
    @IsString()
    taskId:string
  
  }

  export class EditTaskNotesDto {
   
    @IsOptional()
    @IsString()
    taskId: string;

    @IsOptional()
    @IsString()
    note: string;
  
   
  }