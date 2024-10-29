import { IsOptional, IsString } from 'class-validator';
import { ILike } from 'typeorm';
let _ = require('lodash');

export class PaginationDto {
  @IsOptional()
  @IsString()
  page: string = '1';

  @IsOptional()
  @IsString()
  per_page: string = '10';

  @IsString()
  @IsOptional()
  fieldSet: string;

  @IsOptional()
  @IsString()
  sort_by: string = 'created_at';

  @IsOptional()
  @IsString()
  sort_order: string = 'DESC';

  paginationMapper() {
    const skip =
      parseInt(this.page) > 1
        ? (parseInt(this.page) - 1) * parseInt(this.per_page)
        : 0;

    return {
      page: parseInt(this.page),
      take: parseInt(this.per_page),
      skip: skip,
    };
  }

  orderMapper() {
    const sortArr = this.sort_by.split('.');
    let order: any = { [this.sort_by]: this.sort_order };

    if (sortArr && sortArr.length === 2) {
      order = { [sortArr[0]]: { [sortArr[1]]: this.sort_order } };
    }

    return order;
  }
}
