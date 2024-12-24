import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateFileDto {
  // @IsNotEmpty({ message: "temp_id is required" })
  // // @IsString({ message: 'temp_id must be a valid string' })
  // @IsString()
  // temp_id: string;

  @IsNotEmpty({ message: "file_name is required" })
  @IsString({ message: "fileName must be a valid string" })
  file_name: string;

  @IsNotEmpty({ message: "doc_type is required" })
  @IsString({ message: "docType must be a valid string" })
  doc_type: string;

  @IsNotEmpty({ message: "file_size is required" })
  @IsString()
  file_size: string;

  @IsNotEmpty({ message: "parent_id is required" })
  @IsString({ message: "parent_id must be a valid string" })
  parent_id: string;
}

export class UpdateFileDto {
  @IsOptional()
  @IsString()
  fileName?: string;

  @IsOptional()
  @IsString()
  docType?: string;

  @IsOptional()
  @IsNumber()
  fileSize?: number;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}

export class GetFolderIdDto {
  @IsNotEmpty({ message: "Claim Number is required" })
  @IsString({ message: "Claim number must be a proper string" })
  claimNumber: string;

  @IsNotEmpty({ message: "File Type is required" })
  @IsString({ message: "File type must be a proper string" })
  fileType: string;
}

export class CreateFileNotesDto {
  @IsNotEmpty({ message: "fileId is required" })
  @IsNumber()
  fileId: number;

  @IsNotEmpty({ message: "title is required" })
  @IsString({ message: "title must be a proper string" })
  title: string;

  @IsNotEmpty({ message: "description is required" })
  @IsString({ message: "description must be a proper string" })
  description: string;

  @IsNotEmpty({ message: "updatedBy is required" })
  @IsString({ message: "updatedBy must be a proper string" })
  updatedBy: string;

  // @IsNotEmpty({ message: 'parentType is required' })
  // @IsString({ message: 'parentType must be a proper string' })
  // parentType: string;
}

export class EditNotesDto {
  @IsNotEmpty({ message: "note_id is required" })
  @IsString({ message: "note_id must be a valid string" })
  note_id: string;

  @IsNotEmpty({ message: "title is required" })
  @IsString({ message: "title must be a valid string" })
  title: string;

  @IsNotEmpty({ message: "description is required" })
  @IsString({ message: "description must be a valid string" })
  description: string;

  @IsNotEmpty({ message: "updatedBy is required" })
  @IsString({ message: "updatedBy must be a valid string" })
  updatedBy: string;
}

export class GetFileNotesDto {
  @IsNotEmpty({ message: "fileId is required" })
  @IsNumber()
  fileId: number;
}

export class DeleteNoteDto {
  @IsNotEmpty({ message: "noteId is required" })
  @IsString({ message: "noteId must be a valid string" })
  noteId: string;
}

export class DownloadFile {

  @IsArray({ message: "fileIds must be an array of numbers" })
  @IsNumber({}, { each: true, message: "Each file ID must be a number" })
  temp_id: number[];


  @IsBoolean({message: 'isAnnotation must be a boolean value'})
  isAnnotation: boolean;
  
}
