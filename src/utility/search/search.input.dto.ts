import { IsBoolean, IsOptional, IsString } from "class-validator";
import { ObjectId } from "typeorm";

export class SearchInputDto {

  @IsOptional()
  @IsString()
  page: string;

  @IsOptional()
  @IsString()
  per_page: string;

  @IsOptional()
  @IsString()
  search: string;

  @IsString()
  @IsOptional()
  fieldset: string;

  @IsOptional()
  @IsString()
  search_by: string;

  @IsOptional()
  @IsString()
  sort_by: string;

  @IsOptional()
  @IsString()
  sort_order: string;

  @IsOptional()
  @IsString()
  is_read: string;

  @IsOptional()
  @IsString()
  priority: number;

  @IsOptional()
  @IsString()
  start_date: string;

  @IsOptional()
  @IsString()
  end_date: string;

  @IsOptional()
  @IsString()
  type: string;
}
