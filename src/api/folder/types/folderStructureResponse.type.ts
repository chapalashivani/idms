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
  dateCreated: Date;

  @Expose()
  dateModified: Date;
}
