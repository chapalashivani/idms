import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateFolderNotesDto {
  @IsString()
  @IsNotEmpty()
  note: string;

  @IsString()
  @IsNotEmpty()
  folder: string;

  @IsString()
  @IsNotEmpty()
  department: string;
}

export class EditFolderNotesDto {
  @IsOptional()
  @IsString()
  note: string;

  @IsOptional()
  @IsString()
  folder: string;

  @IsOptional()
  @IsOptional()
  department: string;
}
