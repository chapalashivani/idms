import { Expose } from "class-transformer";

export class PermissionResponseDto {
  @Expose()
  id: number;

  @Expose()
  permission_name: string;

  @Expose()
  permission_description: string;

  @Expose()
  permission_group: string;
}
