import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  CreateUserTeamDto,
  TeamCreationDTO,
  TeamUpdateDTO,
} from "./dto/team.dto";
import { TeamService } from "./team.service";
import { SearchInputDto } from "src/utility/search.input.dto";
import { PaginationDto } from "src/utility/pagination.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

// @UseGuards(JwtAuthGuard)
@Controller("team")
export class TeamController {
  constructor(private teamService: TeamService) {}
  @Post()
  async createTeam(@Body() teamCreateDto: TeamCreationDTO): Promise<any> {
    return this.teamService.createTeam(teamCreateDto);
  }

  @Get(":teamId")
  async getTeam(@Param("teamId") teamId: number): Promise<any> {
    return this.teamService.getTeam(teamId);
  }

  @Post(":teamId/users")
  async addUsersToTeam(
    @Param("teamId") teamId: number,
    @Body() createUserTeamDto: CreateUserTeamDto
  ): Promise<any> {
    return this.teamService.addUsersToTeam(createUserTeamDto, teamId);
  }

  @Patch(":teamId")
  async editUserTeam(
    @Param("teamId") teamId: number,
    @Body() teamUpdateDTO: TeamUpdateDTO
  ): Promise<any> {
    return this.teamService.editUserTeam(teamUpdateDTO, teamId);
  }

  @Post("list")
  async listTeams(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return this.teamService.listTeams(paginationDto, searchInputDto);
  }
}
