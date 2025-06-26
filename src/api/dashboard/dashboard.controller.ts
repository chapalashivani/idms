import {
  Body,
  Controller,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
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

<<<<<<< exception
  @Post("exception-list")
  async exceptionList(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() param: SearchInputDto
  ): Promise<any> {
    return this.dashboardService.exceptionList(req, res, param, body);
  }
=======
  @Post('user-counts')
  async taskSummary(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: { start_date?: string; end_date?: string }
  ) {
    return await this.dashboardService.taskUserDashboardCount(req, res, body);
  }



>>>>>>> development
}
