import { Exclude, Expose, Type } from "class-transformer";

@Exclude()
class PermissionDto {
  @Expose()
  id: number;

  @Expose()
  permissionName: string;
}

Exclude()
export class RoleResponseDto {
  @Expose()
  id: number;

  @Expose()
  role_name: string;

  @Expose()
  gid_number: number;

  @Expose()
  @Type(() => PermissionDto)
  permissions: PermissionDto[];

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
