import { Exclude, Expose, Type } from "class-transformer";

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
export class AccountResponseDto {
  @Expose()
  id: number;

  @Expose()
  account_name: string;

  @Expose()
  email: string;

  @Expose()
  @Type(() => RoleResponseDto)
  role: RoleResponseDto;

  @Expose()
  @Type(() => DepartmentResponseDto)
  departments: DepartmentResponseDto;
}
