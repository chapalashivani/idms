import { Type } from "class-transformer";
import { IsArray, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, ValidateNested } from "class-validator";

  export class FolderDTO {
    @IsString()
    @IsNotEmpty()
    claim_number: string;

    @IsString()
    @IsNotEmpty()
    sub_claim_number: string;
  
    @IsString()
    @IsNotEmpty()
    claimant_name: string;

    @IsNotEmpty()
    value: object;

    @IsString()
    @IsNotEmpty()
    file_type: string;
  
  }

  export class FileUploadDTO {
    @IsString()
    @IsOptional()
    claim_number: string;

    @IsString()
    @IsOptional()
    claimant_name: string;

    @IsString()
    @IsOptional()
    sub_claim_number: string;


    @IsOptional()
    value: object;

    @IsString()
    @IsOptional()
    name: string;

    @IsString()
    @IsOptional()
    file_type: string;

  }

  export class CreateFolderDto {
   
    @IsNotEmpty()
    folder_name: string;

    @IsNotEmpty()
    @IsString()
    parent_id: string;

    



}
  
  export class FolderRenameDto{
    @IsString()
    @IsNotEmpty()
    folder_name: string;
  }

  export class UpdateFolderPropertiesDTO {
    @IsNotEmpty()
    folder_properties:JSON;
  }
  