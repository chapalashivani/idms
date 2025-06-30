import { Body, Controller, Get, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { DashboardService } from "./dashboard.service";
import { DashboardDTO } from "./dto/dashboard.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("dashboard")
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Post("document-status")
  async DocumentStatus(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DashboardDTO
  ): Promise<any> {
    return this.dashboardService.documentStatus(req, res, body);
  }

  @Post("document-stats")
  async documentStats(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DashboardDTO
  ): Promise<any> {
    return this.dashboardService.documentStats(req, res, body);
  }

  @Post('user-counts')
  async taskSummary(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: { start_date?: string; end_date?: string }
  ) {
    return await this.dashboardService.taskUserDashboardCount(req, res, body);
  }
 
  @Get('division_wise_within_vs_breached_due_date')
  async getDueDateStatusByDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
  ) {
    return await this.dashboardService.completedVsBreachedTasksByDivision(req,res,param );
  }

  @Get('overall_tasks_within_vs_breached_due_date')
  async getOverallDueDateStatus(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
  ) {
    return await this.dashboardService.completedVsBreachedTasks(req,res,param );
  }



}
