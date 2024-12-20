import { Exclude, Expose } from "class-transformer";

@Exclude()
export class EntityResponseDto {
  @Expose()
  id: number;

  @Expose()
  location: string;

  @Expose()
  folder_name: string;

  @Expose()
  document_name: string;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  @Expose()
  entity_type:string
}