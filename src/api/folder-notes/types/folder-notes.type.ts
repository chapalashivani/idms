import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { DepartmentListResponseDto } from "src/api/department/types/departmentResponse.type";

@Exclude()
export class FolderNotesListResponseDto {
  @Expose()
  id: string;

  @Expose()
  note: string;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => DepartmentListResponseDto)
  department: DepartmentListResponseDto;

  @Expose()
  folder: any;
}
