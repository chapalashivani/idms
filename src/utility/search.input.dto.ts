import { IsOptional, IsString } from 'class-validator';
import { ILike } from 'typeorm';
let _ = require('lodash');

export class SearchInputDto {

  @IsOptional()
  @IsString()
  search: string = '';

  @IsOptional()
  @IsString()
  search_by: string = 'name';

  @IsOptional()
  filter: {}

}