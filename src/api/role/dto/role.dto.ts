import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class RoleCreateDTO {
  @IsNotEmpty({ message: "role name cannot be empty" })
  @IsString({ message: "role name must be a valid string" })
  role_name: string;

  @IsArray()
  @ArrayNotEmpty({ message: 'No permission have added' })
  @IsString({ each: true })
  permissions: string[];

  @IsArray()
  @ArrayNotEmpty({ message: 'No groups have added' })
  @IsString({ each: true })
  groups: string[];

  @IsNotEmpty()
  @IsNumber()
  gid_number:number;
}

export class RoleEditDTO {
  @IsOptional()
  @IsString({ message: "role name must be a valid string" })
  role_name: string;

  @IsOptional()
  @IsString({ each: true })
  permissions: string[];

  @IsOptional()
  @IsString({ each: true })
  groups: string[];

  @IsOptional()
  @IsNumber()
  gid_number:number;

}

export class PermissionCreateDTO {
  @IsNotEmpty({ message: "permission name cannot be empty" })
  @IsString({ message: "permission name must be a valid string" })
  permission_name: string;

}
