import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AuthGuard } from 'src/guard/auth.guard';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { TaskHistoryService } from './task-history.service';
import { TaskService } from '../task/task.service';

@Controller('task-history')
@UseGuards(AuthGuard)
export class TaskHistoryController {
  constructor(private readonly taskHistoryService: TaskHistoryService) {}

  @Post("list")
  async listTaskHistory(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskHistoryService.listTaskHistory(req, res, param, body);
  }

   @Post("task/:id")
    async getTaskHistory(
      @Req() req:Request,
      @Res() res:Response,
      @Query() param: SearchInputDto,
      @Body() body: any){
      return this.taskHistoryService.getTaskHistoryByTaskId(req,res, param, body);
    }

    // @Post("latest-all")
    // async getAllLatestTaskList(
    //   @Req() req: Request,
    //   @Res() res: Response,
    //   @Query() param: SearchInputDto
    // ) {
    //   return this.taskHistoryService.getAllTaskHistoryList(req, res, param);
    // }

    @Get("/:id")
    async getTaskHistoryInfo(
    @Req() req: Request,
    @Res() res: Response)
    {
      return this.taskHistoryService.getTaskHistoryInfo(req, res);
    }

    @Post("export-task-history")
      async exportTask(
        @Req() req: Request,
        @Res() res: Response,
        @Query() param: SearchInputDto,
        @Body() body: any
      ): Promise<void> {
        try {
          const { stream, filename, format } = await this.taskHistoryService.exportTaskHistory(res, req, param, body);

          res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

          if (format === "pdf") {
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




}
