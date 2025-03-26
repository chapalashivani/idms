import { Exclude, Expose, Type } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";

@Exclude()
export class FolderTypeListResponseDTO {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;
}
