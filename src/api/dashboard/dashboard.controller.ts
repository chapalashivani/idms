import { Body, Controller, Get, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { DashboardService } from "./dashboard.service";
import { DashboardDTO } from "./dto/dashboard.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { Response, Request } from 'express';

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

  // for pie chart in dashboard user page
  @Post("task-status-breakdown")
  async taskStatusBreakdown(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DashboardDTO
  ):Promise<any>{
    return this.dashboardService.taskStatusBreakdown(req, res);
  }

  @Post("exception-list")
  async exceptionList(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() param: SearchInputDto
  ): Promise<any> {
    return this.dashboardService.exceptionList(req, res, param, body);
  }

  @Post("user-counts")
  async taskSummary(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: { start_date?: string; end_date?: string }
  ) {
    return await this.dashboardService.taskUserDashboardCount(req, res, body);
  }
 
  @Get('division-wise-due-date-stats')
  async getDueDateStatusByDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
  ) {
    return await this.dashboardService.completedVsBreachedTasksByDivision(req,res,param );
  }

  @Get('overall_due_date_stats')
  async getOverallDueDateStatus(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
  ) {
    return await this.dashboardService.completedVsBreachedTasks(req,res,param );
  }

  @Post('task-analysis-counts')
  async taskAnalysisCounts(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: { start_date?: string, end_date?: string, priority?: string }
  ){
    return await this.dashboardService.taskAnalysisCounts(req, res, body);
  }


  @Post("exception-report")
  async exportMyTaskPageWise(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    try {
      const { stream, filename } = await this.dashboardService.exceptionReport(
        res,
        req,
        param,
        body
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );

      if (body.format === "pdf") {
        res.setHeader("Content-Type", "application/pdf");
        res.send(stream);
      } else {
        res.setHeader("Content-Type", "text/csv");
        res.send(stream);
      }
    } catch (error) {
      res.status(400).send({ message: error.message });
    }
  }
  
  @Post("department-wise-task-status")
  async departmentWiseTaskCount(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() param:any
  ): Promise<any> {
    return this.dashboardService.divisionWiseSummary(req, res, body,param);
  }
  
  @Post("step-breakdown")
  async stepWiseTaskStatusCount(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() param:any
  ): Promise<any> {
    return this.dashboardService.stepWiseTaskStatus(req, res, body,param);
  }

  @Post('export-step-breakdown')
  async exportStepBreakdown(
    @Req() req:Request,
    @Res() res:Response,
    @Body() body:any,
    @Query() param:any
  ):Promise<any>{
    return this.dashboardService.exportStepBreakdown(req, res, body,param);
  }


  
}
