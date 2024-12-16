import { IsString, IsNotEmpty, IsArray, ValidateNested, IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class SubClaimDto {
  @IsString()
  @IsNotEmpty()
  sub_claim_number: string;

  @IsString()
  @IsNotEmpty()
  claimant_name: string;
}

export class CreateClaimDto {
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
