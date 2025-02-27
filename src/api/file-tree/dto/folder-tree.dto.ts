import { IsString, IsArray, IsOptional, IsNotEmpty } from "class-validator";

export class CreateFileTreeSettingsDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  option_ids: string[];

  @IsNotEmpty()
  @IsString()
  key:string
}

export class UpdateFileTreeSettingsDto {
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
