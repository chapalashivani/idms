import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TeamEntity, UserTeamEntity } from './entity/team.entity';
import { Repository } from 'typeorm';
import {
  CreateUserTeamDto,
  TeamCreationDTO,
  TeamUpdateDTO,
} from './dto/team.dto';
import { plainToInstance } from 'class-transformer';
import {
  TeamCreationResponseDto,
  TeamUpdatedResponseDto,
  UserResponseDto,
} from './types/teamResponse.type';
import { I18nIdmsService } from '../i18n/i18nIdms.service';
import { AccountEntity } from '../account/entity/account.entity';
import { SearchInputDto } from 'src/utility/search.input.dto';
import { FilterMapper } from 'src/utility/filter.mapper';
import { PaginationResponse } from 'src/utility/pagination.response';
import { PaginationDto } from 'src/utility/pagination.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(TeamEntity)
    private readonly teamRepository: Repository<TeamEntity>,
    @InjectRepository(UserTeamEntity)
    private readonly userTeamRepository: Repository<UserTeamEntity>,
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
    private readonly i18n: I18nIdmsService,
    private eventEmitter: EventEmitter2,
  ) {}

  async createTeam(teamCreateDto: TeamCreationDTO): Promise<any> {
    try {
      const lead = await this.accountRepository.findOneOrFail({
        where: { id: teamCreateDto.leadId },
      });
      const createdByUser = await this.accountRepository.findOneOrFail({
        where: { id: 1 },
      });
      const newTeam = this.teamRepository.create({
        ...teamCreateDto,
        lead,
        createdBy: createdByUser,
      });
      const createdTeam = await this.teamRepository.save(newTeam);

      const userTeamEntry = this.userTeamRepository.create({
        team: createdTeam,
        user: lead,
      });
      await this.userTeamRepository.save(userTeamEntry);
      const action = `A new team ${createdTeam.team_name} created by ${createdByUser.account_name}`
      this.eventEmitter.emit('event.data.audit', {
        action: action,
        account: createdByUser
      });
      return {
        message: this.i18n.getMessage('res.teamCreation', 'en'),
        data: plainToInstance(TeamCreationResponseDto, createdTeam),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async findTeamById(team_id: number): Promise<TeamEntity> {
    const team = await this.teamRepository.findOne({
      where: { id: team_id },
      relations: ['userTeams', 'lead', 'userTeams.user', 'createdBy'],
    });
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    return team;
  }

  async addUsersToTeam(
    createUserTeamDto: CreateUserTeamDto,
    teamId: number,
  ): Promise<any> {
    try {
      const team = await this.findTeamById(teamId);
      if (!team) {
        throw new HttpException(
          this.i18n.getMessage('res.teamNotFound', 'en'),
          HttpStatus.NOT_FOUND,
        );
      }
      const { userIds } = createUserTeamDto;

      const userTeams: UserTeamEntity[] = [];

      for (const userId of userIds) {
        const user = await this.accountRepository.findOne({
          where: { id: userId },
        });
        if (!user) {
          return null;
        }

        const userTeam = this.userTeamRepository.create({
          user,
          team,
        });
        userTeams.push(userTeam);
      }
      const savedUsers = await this.userTeamRepository.save(userTeams);
      return savedUsers;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async editUserTeam(
    teamUpdateDTO: TeamUpdateDTO,
    teamId: number,
  ): Promise<any> {
    try {
      const existingTeam = await this.findTeamById(teamId);
      if (!existingTeam) {
        throw new HttpException(
          this.i18n.getMessage('res.teamNotFound'),
          HttpStatus.NOT_FOUND,
        );
      }

      Object.assign(
        existingTeam,
        teamUpdateDTO.team_name && { team_name: teamUpdateDTO.team_name },
      );
      Object.assign(
        existingTeam,
        teamUpdateDTO.team_description && {
          team_description: teamUpdateDTO.team_description,
        },
      );

      if (
        teamUpdateDTO.leadId &&
        teamUpdateDTO.leadId !== existingTeam.lead?.id
      ) {
        existingTeam.lead = await this.findLeadById(teamUpdateDTO.leadId);
        await this.ensureUserInTeam(existingTeam, teamUpdateDTO.leadId);
      }

      if (teamUpdateDTO.userIds) {
        await this.updateTeamUsers(existingTeam, teamUpdateDTO.userIds);
      }

      const updatedByUser = await this.accountRepository.findOneOrFail({
        where: { id: 1 },
      });

      existingTeam.updatedBy = updatedByUser;

      const updatedTeam = await this.teamRepository.save(existingTeam);

      const usersResponse = updatedTeam.userTeams.map((userTeam) =>
        plainToInstance(UserResponseDto, userTeam.user),
      );

      const responseData = {
        ...updatedTeam,
        users: usersResponse,
      };

      return {
        message: this.i18n.getMessage('res.teamUpdate', 'en'),
        data: plainToInstance(TeamUpdatedResponseDto, responseData),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  private async findLeadById(leadId: number): Promise<AccountEntity> {
    const lead = await this.accountRepository.findOne({
      where: { id: leadId },
    });
    if (!lead)
      throw new HttpException('Lead user not found', HttpStatus.BAD_REQUEST);
    return lead;
  }

  private async ensureUserInTeam(team: TeamEntity, userId: number) {
    const existingUserTeam = await this.userTeamRepository.findOne({
      where: { team: { id: team.id }, user: { id: userId } },
    });
    if (!existingUserTeam) {
      const newUserTeam = this.userTeamRepository.create({
        team,
        user: await this.findLeadById(userId),
      });
      await this.userTeamRepository.save(newUserTeam);
    }
  }

  private async updateTeamUsers(team: TeamEntity, userIds: number[]) {
    const existingUserTeams = await this.userTeamRepository.find({
      where: { team: { id: team?.id } },
      relations: ['user', 'team'],
    });
    const currentUserIds = existingUserTeams.map(
      (userTeam) => userTeam?.user?.id,
    );

    const usersToAdd = userIds.filter((id) => !currentUserIds.includes(id));
    const usersToRemove = existingUserTeams.filter(
      (userTeam) => !userIds.includes(userTeam?.user?.id),
    );

    const teamdata = await this.teamRepository.findOneOrFail({
      where: { id: team?.id },
    });

    for (const userId of usersToAdd) {
      const user = await this.accountRepository.findOne({
        where: { id: userId },
      });
      if (user) {
        const userPayload = new UserTeamEntity().bind({
          team: new TeamEntity().bind({ id: team?.id }),
          user: new AccountEntity().bind({ id: user?.id }),
        });
        await this.userTeamRepository.save(userPayload);
      }
    }

    await this.userTeamRepository.remove(usersToRemove);
  }

  async listTeams(
    paginationDto: PaginationDto,
    searchInputDto: SearchInputDto,
  ) {
    const pagination = paginationDto.paginationMapper();
    const { skip, take } = pagination;
    const filter_input = searchInputDto?.filter;
    const filter = FilterMapper(filter_input, searchInputDto);
    const queryOptions = {
      where: filter,
      skip,
      take,
      order: paginationDto.orderMapper(),
      relations: ['lead', 'userTeams', 'userTeams.user', 'createdBy'],
      withDeleted: false,
    };

    const [data, total] = await this.teamRepository.findAndCount(queryOptions);

    const transformedData = plainToInstance(TeamUpdatedResponseDto, data, {
      excludeExtraneousValues: true,
    });
    const send_data = { data: transformedData, total, pagination };
    return PaginationResponse(send_data);
  }

  async getTeam(team_id: number): Promise<any> {
    const team = await this.findTeamById(team_id);
    console.log(team);
    return {
      message: this.i18n.getMessage('res.teamUpdate', 'en'),
      data: plainToInstance(TeamUpdatedResponseDto, team),
      statusCode: HttpStatus.OK,
    };
  }
}
