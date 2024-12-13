import { Type } from "class-transformer";
import {
  IsObject,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsIn,
} from "class-validator";

export class FolderStructureInfoDTO {
  @IsNotEmpty({ message: "Folder tree Structure must not be empty" })
  @IsObject({ message: "Must be a valid json" })
  folderTreeData: object;

  @IsNotEmpty({ message: "Version is required" })
  @IsString({ message: "Version must be a valid string" })
  version: string;

  @IsNotEmpty({message:"Folder Name is required"})
  rootFolderName:string;

  @IsNotEmpty({message:"Department Name is required"})
  department:string

}

export class updateFolderStructureInfoDTO {
  @IsNotEmpty({ message: "Folder tree Structure must not be empty" })
  @IsObject({ message: "Must be a valid json" })
  folderTreeData: object;

  @IsNotEmpty({ message: "Version is required" })
  @IsString({ message: "Version must be a valid string" })
  version: string;

  @IsNotEmpty({message:"Folder Name is required"})
  rootFolderName:string;

  @IsNotEmpty({message:"Department Name is required"})
  department:string

  @IsNotEmpty({ message: 'Status is required' })
  @IsIn(['active', 'inactive'], { message: 'Status must be either "active" or "inactive"' })
  status: "active" | "inactive";
}


export class CreateFolderDto {
  @IsNotEmpty({ message: "Folder name is required" })
  @IsString({ message: "Folder name must be a string" })
  folderName: string;

  @IsOptional()
  @IsString({ message: "Parent ID must be a string" })
  parentId?: string;

  @IsNotEmpty({ message: "Folder type is required" })
  @IsString({ message: "Folder type must be a string" })
  folderType: string;
}

export class SearchClaimDto {
  @IsNotEmpty({ message: "Claim number is required" })
  @IsString({ message: "Claim Number must be a string" })
  claimNumber: string;
}

export class CreateFolderNotesDto {
  @IsNotEmpty({ message: "fileId is required" })
  @IsString({ message: "fileId must be a proper string" })
  folderId: string;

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

export class GetNotesDto {
  @IsNotEmpty({ message: "folderId is required" })
  @IsString({ message: "folderId must be a valid string" })
  folderId: string;
}

export class DeleteFolderNoteDto {
  @IsNotEmpty({ message: "noteId is required" })
  @IsString({ message: "noteId must be a valid string" })
  noteId: string;
}

export class GetBasicInformationDto {
  @IsNotEmpty({ message: "claimNumber is required" })
  @IsString({ message: "claimNumber must be a valid string" })
  claimNumber: string;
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

export class CreateSubFolderTreeDto {
  @IsNotEmpty({ message: "sub_claim_number is required" })
  @IsString({ message: "sub_claim_number must be a proper string" })
  sub_claim_number: string;

  @IsNotEmpty({ message: "claim_number is required" })
  @IsString({ message: "claim_number must be a proper string" })
  claim_number: string;

  @IsNotEmpty({ message: "parent_id is required" })
  @IsString({ message: "parent_id must be a proper string" })
  parent_id: string;

  @IsNotEmpty({ message: "sub_folder_type is required" })
  @IsString({ message: "sub_folder_type must be a proper string" })
  sub_folder_type: string;

  @IsNotEmpty({ message: "custom_data is required" })
  @IsString({ message: "custom_data must be a proper string" })
  custom_data: string;
}

export class GetSubFolderTreeDto {
  @IsNotEmpty({ message: "claim_number is required" })
  @IsString({ message: "claim_number must be a valid string" })
  claim_number: string;

  @IsNotEmpty({ message: "sub_folder_type is required" })
  @IsString({ message: "sub_folder_type must be a valid string" })
  sub_folder_type: string;
}

export class RenameFolderDto {
  @IsNotEmpty({ message: "" })
  @IsString({ message: "" })
  folder_id: string;

  @IsNotEmpty({ message: "" })
  @IsString({ message: "" })
  folder_new_name: string;
}

class SubCliamDto {
  @IsNotEmpty()
  @IsString()
  claim_number: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty({ message: "Folder type is required" })
  @IsString({ message: "Folder type must be a string" })
  folderType: string;
}

export class CreateSubClaimFolderDto {
  @IsString()
  version: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubCliamDto)
  folders: SubCliamDto[];

  @IsNotEmpty({ message: "parent_id is required" })
  @IsString({ message: "parent_id must be a proper string" })
  parent_id: string;
}
