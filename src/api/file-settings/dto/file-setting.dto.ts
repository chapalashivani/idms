import { IsString, IsArray, IsOptional, IsNotEmpty } from "class-validator";

export class CreateFileSettingsDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  option_ids: string[];
}

export class UpdateFileSettingsDto {
  @IsNotEmpty()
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

export class UpdateFileOptionsDto {
  @IsArray()
  @IsString({ each: true })
  option_ids?: string[];
}




