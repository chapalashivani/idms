import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class GroupCreateDTO {
  @IsNotEmpty({ message: "group name cannot be empty" })
  @IsString({ message: "group name must be a valid string" })
  group_name: string;

  @IsArray()
  @ArrayNotEmpty({ message: 'No users have added' })
  @IsString({ each: true })
  users: string[];

  @IsArray()
  @ArrayNotEmpty({ message: 'No roles have added' })
  @IsString({ each: true })
  roles: string[];
}

export class GroupEditDTO {
  @IsOptional()
  @IsString({ message: "group name must be a valid string" })
  group_name: string;

  @IsArray()
  @ArrayNotEmpty({ message: 'No roles have added' })
  @IsString({ each: true })
  roles: string[];
  
  @IsOptional()
  @IsString({ each: true })
  users: string[];

}

export class PermissionCreateDTO {
  @IsNotEmpty({ message: "permission name cannot be empty" })
  @IsString({ message: "permission name must be a valid string" })
  permission_name: string;

}
