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
    @IsNotEmpty()
    claim_number: string;

    @IsString()
    @IsNotEmpty()
    claimant_name: string;

    @IsString()
    @IsNotEmpty()
    sub_claim_number: string;


    @IsNotEmpty()
    value: object;

    @IsString()
    @IsOptional()
    name: string;

    @IsString()
    @IsNotEmpty()
    file_type: string;

  }