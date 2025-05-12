import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreatePdfTimerDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  start_time: Date;

  @IsString()
  @IsNotEmpty()
  folder: string;

  @IsString()
  @IsNotEmpty()
  folder_name: string;

  @IsString()
  @IsNotEmpty()
  url: string;
}

export class EditPdfTimerDto {

  @IsString()
  @IsOptional()
  document_open_time: Date;

  @IsString()
  @IsOptional()
  protocal_hit_time: Date;

  @IsString()
  @IsOptional()
  render_time: string;

  @IsString()
  @IsOptional()
  loading_close_time: Date;
}
