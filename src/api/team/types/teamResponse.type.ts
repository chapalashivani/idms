import { Exclude, Expose, Transform, Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';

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
export class TeamCreationResponseDto {
  @Expose()
  team_name: string;

  @Expose()
  team_description: string;

  @Expose()
  @Type(() => UserResponseDto)
  lead: UserResponseDto[];

  @Expose()
  @Type(() => UserResponseDto)
  createdBy: UserResponseDto[];
}

@Exclude()
export class TeamUpdatedResponseDto {
  @Expose()
  team_name: string;

  @Expose()
  team_description: string;

  @Expose()
  @Type(() => UserResponseDto)
  createdBy: UserResponseDto[];

  @Expose()
  @Type(() => UserResponseDto)
  lead: UserResponseDto[];

  @Expose()
  @Type(() => UserResponseDto)
  @Transform(({ obj }) => {
    if (Array.isArray(obj.userTeams)) {
      return obj.userTeams.map((userTeam) => userTeam.user);
    }
    return [];
  })
  users: UserResponseDto[];
}
