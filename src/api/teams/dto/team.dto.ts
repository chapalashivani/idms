import {
  IsString,
  IsUUID,
  IsBoolean,
  ArrayMinSize,
  ValidateNested,
  IsNotEmpty,
  IsOptional,
} from "class-validator";
import { Type } from "class-transformer";

class UserDto {
  @IsNotEmpty()
  @IsUUID()
  id: string;

  @IsNotEmpty()
  @IsBoolean()
  is_admin: boolean;
}

export class TeamCreateDto {
  @IsNotEmpty()
  @IsString()
  team_name: string;

  @IsNotEmpty()
  @IsUUID()
  division: string;

  @ArrayMinSize(1, { message: "At least one user must be provided" })
  @ValidateNested({ each: true })
  @Type(() => UserDto)
  users: UserDto[];
}

class UserUpdateDto {
  @IsOptional()
  @IsUUID()
  id: string;

  @IsOptional()
  @IsBoolean()
  is_admin: boolean;
}

export class TeamUpdateDto {
  @IsOptional()
  @IsString()
  team_name: string;

  @IsOptional()
  @IsUUID()
  division: string;

  @IsOptional()
  @Type(() => UserUpdateDto)
  users: UserUpdateDto[];
}
