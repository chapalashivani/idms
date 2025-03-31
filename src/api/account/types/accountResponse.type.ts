import { Exclude, Expose, Type } from "class-transformer";
import { GroupResponseDto } from "src/api/groups/types/groupResponse.type";

@Exclude()
export class RoleResponseDto {
  @Expose()
  id: number;

  @Expose()
  role_name: string;
}

@Exclude()
export class DepartmentResponseDto {
  @Expose()
  id: number;

  @Expose()
  department_name: string;
}

@Exclude()
export class AccountListResponseDto {
  @Expose()
  id: number;

  @Expose()
  account_name: string;

  @Expose()
  email: string;

  // @Expose()
  // @Type(() => RoleResponseDto)
  // role: RoleResponseDto;

  @Expose()
  is_active: boolean;

  @Expose()
  @Type(() => DepartmentResponseDto)
  departments: DepartmentResponseDto;

  @Expose()
  user_name:string
}

@Exclude()
export class AccountResponseDto {
  @Expose()
  id: number;

  @Expose()
  account_name: string;

  @Expose()
  user_name: string;

  @Expose()
  email: string;

  @Expose()
  @Type(() => GroupResponseDto)
  user_groups: GroupResponseDto;

  @Expose()
  is_active: boolean;

  @Expose()
  @Type(() => DepartmentResponseDto)
  departments: DepartmentResponseDto;
}
