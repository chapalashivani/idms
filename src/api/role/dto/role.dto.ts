import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class RoleDetailsDTO {
  @IsNotEmpty({ message: "role name cannot be empty" })
  @IsString({ message: "role name must be a valid string" })
  role_name: string;

  @IsArray()
  @ArrayNotEmpty({ message: 'No permission have added' })
  @IsNumber({}, { each: true })
  permissionIds: number[];

  // @IsNotEmpty({ message: "email cannot be empty" })
  // @IsEmail({}, { message: "Invalid email format" })
  // email: string;

  // @IsNotEmpty({ message: "role cannot be empty" })
  // @IsNumber()
  // roleId: number;

  // @IsNotEmpty({ message: "department cannot be empty" })
  // departmentId: number;
}

export class RoleEditDTO {
  @IsOptional()
  @IsString({ message: "role name must be a valid string" })
  role_name: string;

  @IsOptional()
  @IsNumber({}, { each: true })
  permissionIds: number[];

}
