import { Exclude, Expose } from "class-transformer";

@Exclude()
export class FolderStructureResponseDto {
  @Expose()
  id: number;

  @Expose()
  version: string;

  @Expose()
  status: string;

  @Expose()
  department: string;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
