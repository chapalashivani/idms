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
export class DivisionAccountsDto {
  @Expose()
  id: string;

  @Expose()
  is_admin: boolean;

  @Expose()
  @Type(() => AccountResponseDto)
  account: AccountResponseDto;
}

@Exclude()
export class DivisionListResponseDto {
  @Expose()
  id: string;

  @Expose()
  division_name: string;

  @Expose()
  division_code: string;

  @Expose()
  division_description: string;

  @Expose()
  version: string

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  @Expose()
  @Type(() => DivisionAccountsDto)
  accounts:DivisionAccountsDto[];

  @Expose()
  @Type(() => DepartmentListResponseDto)
  department: DepartmentListResponseDto;

  @Expose()
  @Type(()=> FolderTypeListResponseDTO)
  file_type: FolderTypeListResponseDTO;

  @Expose()
  is_active: boolean;

  @Expose()
  is_common: boolean;
  
}
