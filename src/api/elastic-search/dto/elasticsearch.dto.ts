import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class OcrDetailsDto {
  @IsNotEmpty()
  @IsString()
  doc_data: string;

  @IsOptional()
  @IsString()
  claim_no: string;

  @IsNotEmpty()
  @IsString()
  doc_type: string;

  @IsNotEmpty()
  @IsString()
  temp_id: string;


  @IsNotEmpty()
  @IsString()
  file_name: string;



}

