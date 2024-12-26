import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";

@Exclude()
export class AccountResponseDto {
  @Expose()
  id: number;

  @Expose()
  account_name: string;

  @Expose()
  email: string;
}

@Exclude()
export class DepartmentListResponseDto {
  @Expose()
  id: string;

  @Expose()
  department_name: string;

  @Expose()
  department_description: string;

  @Expose()
  @Type(() => AccountResponseDto)
  createdBy: AccountResponseDto;

  @Expose()
  created_at: Date;
}
