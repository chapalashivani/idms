import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";

@Exclude()
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  account_name: string;

  @Expose()
  email: string;
}

@Exclude()
export class DepartmentCreationResponseDto {
  @Expose()
  department_name: string;

  @Expose()
  department_description: string;

  @Expose()
  @Type(() => UserResponseDto)
  createdBy: UserResponseDto;

  @Expose()
  @Transform(({ obj }) => {
    if (Array.isArray(obj.accounts)) {
      return obj.accounts.map((account) =>
        plainToInstance(UserResponseDto, account)
      );
    }
    return [];
  })
  users: UserResponseDto[];

  @Expose()
  created_at: Date;
}
