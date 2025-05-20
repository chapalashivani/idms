import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { DepartmentListResponseDto } from "src/api/department/types/departmentResponse.type";
import { FolderTypeListResponseDTO } from "src/api/folder-type/types/folder-type.types";

@Exclude()
export class FolderStructureListResponseDTO {
  @Expose()
  id: string;

  @Expose()
  folder_name: string;

  @Expose()
  version: string;

  @Expose()
  is_root:boolean

  @Expose()
  is_active: boolean;

  @Expose()
  @Type(() => DepartmentListResponseDto)
  department: DepartmentListResponseDto;


  @Expose()
  @Type(() => FolderTypeListResponseDTO)
  folder_type: FolderTypeListResponseDTO

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;
}