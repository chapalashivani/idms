import { Exclude, Expose, Type } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";

@Exclude()
export class DrawerOptionDto {
  @Expose()
  id: string;

  @Expose()
  name: string;
}

@Exclude()
export class DrawerSettingsResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  @Type(() => DrawerOptionDto)
  drawer_options: DrawerOptionDto[];

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;
}
