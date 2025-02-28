import { IsString, IsArray, IsOptional, IsNotEmpty } from "class-validator";

export class CreateFileTreeSettingsDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  option_ids: string[];
}

export class UpdateFileTreeSettingsDto {
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  option_ids: string[];
}
