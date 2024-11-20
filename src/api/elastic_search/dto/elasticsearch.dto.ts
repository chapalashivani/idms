import { IsNotEmpty, IsString } from "class-validator";

export class OcrDetailsDto {
  @IsNotEmpty()
  @IsString()
  doc_data: string;

  @IsNotEmpty()
  @IsString()
  claim_no: string;

  @IsNotEmpty()
  @IsString()
  doc_type: string;
}

export class SearchInputDto {
  @IsNotEmpty()
  @IsString()
  search: string;
}
