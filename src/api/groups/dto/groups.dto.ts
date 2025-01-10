import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class GroupCreateDTO {
  @IsNotEmpty({ message: "group name cannot be empty" })
  @IsString({ message: "group name must be a valid string" })
  group_name: string;

  @IsArray()
  @ArrayNotEmpty({ message: 'No permission have added' })
  @IsString({ each: true })
  permissions: string[];
}

export class GroupEditDTO {
  @IsOptional()
  @IsString({ message: "group name must be a valid string" })
  group_name: string;

  @IsOptional()
  @IsString({ each: true })
  permissions: string[];

}

export class PermissionCreateDTO {
  @IsNotEmpty({ message: "permission name cannot be empty" })
  @IsString({ message: "permission name must be a valid string" })
  permission_name: string;

}
