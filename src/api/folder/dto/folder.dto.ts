import { Type } from "class-transformer";
import { IsArray, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, ValidateNested } from "class-validator";

export class SubClaimDto {
    @IsString()
    @IsNotEmpty()
    sub_claim_number: string;
  
    @IsString()
    @IsNotEmpty()
    claimant_name: string;
  }
  
  export class FolderDTO {
    @IsString()
    @IsNotEmpty()
    claim_number: string;
  
    @IsString()
    @IsNotEmpty()
    claimant_name: string;
  
    @IsInt()
    @IsNotEmpty()
    sub_claim_count: number;
  
    @IsString()
    @IsOptional()
    department: string;
  
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SubClaimDto)
    sub_claim: SubClaimDto[];
  }