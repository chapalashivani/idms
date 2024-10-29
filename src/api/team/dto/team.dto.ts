import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  ArrayNotEmpty,
  IsNumber,
} from 'class-validator';

export class TeamCreationDTO {
  @IsNotEmpty({ message: 'Team name cannot be empty' })
  @IsString({ message: 'Team name must be a valid string' })
  team_name: string;

  @IsOptional()
  @IsString({ message: 'Team description must be a valid string' })
  team_description: string;

  @IsNumber()
  @IsNotEmpty()
  leadId: number;
}

export class CreateUserTeamDto {
  @IsArray()
  @ArrayNotEmpty({ message: 'No user have added' })
  @IsNumber({}, { each: true })
  userIds: number[];
}

export class TeamUpdateDTO {
  @IsString({ message: 'Team name must be a valid string' })
  @IsOptional()
  team_name: string;

  @IsOptional()
  @IsString({ message: 'Team description must be a valid string' })
  team_description: string;

  @IsNumber()
  @IsOptional()
  leadId: number;

  @IsArray()
  @IsOptional()
  @IsNumber({}, { each: true })
  userIds: number[];
}
