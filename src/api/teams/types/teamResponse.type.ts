import { Exclude, Expose, Type } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { DivisionListResponseDto } from "src/api/division/types/divisionResponse.type";

@Exclude()
export class TeamMemberResponseDto {
  @Expose()
  is_admin: boolean;

  @Expose()
  @Type(() => AccountResponseDto)
  account: AccountResponseDto;
}

@Exclude()
export class TeamResponseDto {
  @Expose()
  id: number;

  @Expose()
  team_name: string;

  @Expose()
  user_count: string;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  @Type(() => DivisionListResponseDto)
  division: DivisionListResponseDto;

  @Expose()
  @Type(() => TeamMemberResponseDto)
  team_member: TeamMemberResponseDto[];

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
