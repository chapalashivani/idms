import { IsString, IsArray, IsOptional, IsUUID } from "class-validator";

export class CreateFileTreeSettingsDto {
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  option_ids: string[];
}

export class UpdateFileTreeSettingsDto {
  @IsString()
  id: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  option_ids?: string[];
}
