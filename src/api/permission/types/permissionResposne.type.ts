import { Expose } from "class-transformer";

export class PermissionResponseDto {
  @Expose()
  id: number;

  @Expose()
  permissionName: string;
}
