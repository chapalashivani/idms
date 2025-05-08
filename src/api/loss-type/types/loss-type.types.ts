import { Exclude, Expose, Type } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { DepartmentListResponseDto } from "src/api/department/types/departmentResponse.type";
import { FolderTypeListResponseDTO } from "src/api/folder-type/types/folder-type.types";

@Exclude()
export class LossTypeResponseDTO {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  code: string;

  @Expose()
  @Type(() => DepartmentListResponseDto)
  department: DepartmentListResponseDto;

  @Expose()
  @Type(() => FolderTypeListResponseDTO)
  folder_type: FolderTypeListResponseDTO;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;
}
