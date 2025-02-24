import { IsString, IsArray, IsOptional, IsNotEmpty } from "class-validator";

export class CreateDrawerSettingsDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  option_ids: string[];
}

export class UpdateDrawerSettingsDto {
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
