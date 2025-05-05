import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { TeamService } from "./team.service";
import { TeamCreateDto, TeamUpdateDto } from "./dto/team.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("team")
@UseGuards(AuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  async createManualTask(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: TeamCreateDto
  ) {
    return this.teamService.createTeam(req, res, body);
  }

  @Get("/:id")
  async getTeam(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string
  ): Promise<any> {
    return await this.teamService.getTeam(req, res, id);
  }

  @Patch("/:id")
  async updateTeam(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: TeamUpdateDto
  ): Promise<any> {
    return await this.teamService.updateTeam(req, res, id, body)
  }

  @Post("list-team")
  async listTeam(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<any> {
    return await this.teamService.getTeamsList(req, res, param, body)
  }

  @Delete("/:id")
  async deleteTeam(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
  ): Promise<any> {
    return await this.teamService.deleteTeam(req, res, id)
  }

  @Post("/division")
  async teamMembersByDivision(
   @Req() req: Request,
   @Res() res:Response,
   @Param("id") id: string,
   @Query() param: SearchInputDto,
   @Body() body: any
):Promise<any>{
  return await this.teamService.teamMembersByDivision(req,res)
}
}
