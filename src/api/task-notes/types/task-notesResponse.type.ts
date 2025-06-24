import {
    Exclude,
    Expose,
    plainToInstance,
    Transform,
    Type,
  } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { FolderResponseDto } from "src/api/folder/types/folderResponse.type";


Exclude()
export class TaskResponseDto {
  @Expose()
  id: string;

  @Expose()
  task_name:string

  @Expose()
  task_description:string

  @Expose()
  @Type(() => FolderResponseDto )
  folder:FolderResponseDto

  @Expose()
  root_id:string
  
  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  
}

Exclude()
export class TaskNotesResponseDto {
  @Expose()
  id: string;

  @Expose()
  notes: string;

  @Expose()
  is_active: boolean;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  @Expose()
  @Type(() => TaskResponseDto)
  task:TaskResponseDto;
}

