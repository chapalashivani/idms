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

    @IsString()
    @IsNotEmpty()
    sub_claimant_name: string;

    @IsString()
    @IsNotEmpty()
    file_type: string;

    @IsString()
    @IsOptional()
    value: string;
  
  }