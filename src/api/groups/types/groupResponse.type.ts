import { Exclude, Expose, Type } from "class-transformer";

@Exclude()
class PermissionDto {
  @Expose()
  id: string;

  @Expose()
  permission_name: string;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}

Exclude()
export class GroupResponseDto {
  @Expose()
  id: string;

  @Expose()
  group_name: string;

  @Expose()
  @Type(() => PermissionDto)
  permissions: PermissionDto[];

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
