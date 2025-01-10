import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class PermissionCreateDTO {
  @IsNotEmpty({ message: "permission name cannot be empty" })
  @IsString({ message: "permission must be a valid string" })
  permission_name: string;

  @IsOptional()
  @IsString({ message: "permission description must be a valid string" })
  permission_description: string;

}

export class PermissionEditDTO {
  @IsOptional()
  @IsString({ message: "permission name must be a valid string" })
  permission_name: string;

  @IsOptional()
  @IsString({ message: "permission description must be a valid string" })
  permission_description: string;

}

