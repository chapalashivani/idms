import { Exclude, Expose } from "class-transformer";

@Exclude()
export class FolderTypeListResponseDTO {
  @Expose()
  id: string;

  @Expose()
  name: string;
}
