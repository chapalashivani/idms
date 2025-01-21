import { Exclude, Expose, Type } from "class-transformer";

@Exclude()
class PermissionDto {
  @Expose()
  id: string;

  @Expose()
  user_name: string;

  @Expose()
  account_name: string;

  @Expose()
  email: string;
}

@Exclude()
class rolesDto {
  @Expose()
  id: string;

  @Expose()
  role_name: string;
}

Exclude()
export class GroupResponseDto {
  @Expose()
  id: string;

  @Expose()
  group_name: string;

  @Expose()
  @Type(() => PermissionDto)
  users: PermissionDto[];

  @Expose()
  @Type(() => rolesDto)
  roles: rolesDto[];

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
