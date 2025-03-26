import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";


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
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at:Date;
  
}
