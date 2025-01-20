import { Exclude, Expose, Type } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";

@Exclude()
export class FileTreeOptionDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

}

@Exclude()
export class FileTreeSettingsResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  @Type(() => FileTreeOptionDto)
  file_tree_options: FileTreeOptionDto[];

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;
}
