import { Exclude, Expose, Type } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";

@Exclude()
export class FileOptionDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  key: string;

  @Expose()
  is_selected:boolean;
}

@Exclude()
export class FileSettingsResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  @Type(() => FileOptionDto)
  file_options: FileOptionDto[];

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;
}
