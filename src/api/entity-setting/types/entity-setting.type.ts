import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { FolderPropertiesListResponseDto } from "src/api/folder-properties/types/folder-properties.type";

@Exclude()
export class EntitySettingListResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  entity_type: string;

  @Expose()
  @Type(() => FolderPropertiesListResponseDto)
  folder_properties: FolderPropertiesListResponseDto;

  @Expose()
  structure: any;


  @Expose()
  permissions: any;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;
}