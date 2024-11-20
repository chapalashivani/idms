import { Expose } from "class-transformer";

export class SearchResultDto {
  @Expose()
  id: string;

  @Expose()
  claim_no: string;

  @Expose()
  doc_type: string;

  @Expose()
  doc_data: string;
}
