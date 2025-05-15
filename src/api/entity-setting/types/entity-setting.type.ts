import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { DivisionListResponseDto } from "src/api/division/types/divisionResponse.type";
import { FolderPropertiesListResponseDto } from "src/api/folder-properties/types/folder-properties.type";
import { FolderStructureListResponseDTO } from "src/api/folder-structure/types/folder-structure.types";
import { LossTypeResponseDTO } from "src/api/loss-type/types/loss-type.types";
import { PermissionResponseDto } from "src/api/permission/types/permissionResposne.type";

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
  @Type(() => FolderStructureListResponseDTO)
  structure: FolderStructureListResponseDTO;


  @Expose()
  @Type(() => PermissionResponseDto)
  permissions: PermissionResponseDto;

  @Expose()
  @Type(() => LossTypeResponseDTO)
  loss_type: LossTypeResponseDTO;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;

  @Expose()
  description: string;

  @Expose()
  @Type(() => DivisionListResponseDto)
  division: DivisionListResponseDto;

  @Expose()
  document_title: string;
}