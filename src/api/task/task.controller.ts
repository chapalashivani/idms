import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { TaskService } from "./task.service";
import { CreateTaskDto, UpdateTaskDto, BulkUpdateTaskDto, TaskReassignDto } from "./dto/task.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { Response, Request } from 'express';

@Controller("task")
@UseGuards(AuthGuard)
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  async createManualTask(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateTaskDto
  ) {
    return this.taskService.createManualTask(req, res, body);
  }

  @Post('user-counts')
  async taskSummary(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: { start_date?: string; end_date?: string }
  ) {
    return await this.taskService.taskUserDashboardCount(req, res, body);
  }

  @Post("export-task-report")
  async exportTaskReport(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    try {
      const { stream, filename } = await this.taskService.exportTaskReport(res, req, param, body);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      // res.setHeader("Content-Type", "text/csv");
      // res.send(stream);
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


  @Post("export-all-task/all")
  async exportTask(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    try {
      const { stream, filename } = await this.taskService.exportAllTask(res, req, param, body);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      // res.setHeader("Content-Type", "text/csv");
      // res.send(stream);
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

  @Post("export-all-task")
  async exportPageTask(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    try {
      const { stream, filename } = await this.taskService.exportAllTaskPageWise(res, req, param, body);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      // res.setHeader("Content-Type", "text/csv");
      // res.send(stream);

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

  @Post("export-my-task/all")
  async exportMyTask(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    try {
      const { stream, filename } = await this.taskService.exportMyTask(res, req, param, body);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      // res.setHeader("Content-Type", "text/csv");
      // res.send(stream);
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

  @Post("export-my-task")
  async exportMyTaskPageWise(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    try {
      const { stream, filename } = await this.taskService.exportMyTaskPageWise(res, req, param, body);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      // res.setHeader("Content-Type", "text/csv");
      // res.send(stream);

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

  @Post("list-all")
  async getTaskList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskService.getTaskList(req, res, param, body);
  }

  @Post("my-task")
  async getUserTaskList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskService.getUserTaskList(req, res, param, body);
  }

  @Post("all-task")
  async getAllTaskList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskService.getAllTaskList(req, res,param)
  }


  @Post("count")
  async getTaskCount(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskService.getTaskCount(req, res, param, body);
  }

  @Patch("bulk-update")
  async bulkUpdateTask(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ): Promise<any> {
    return await this.taskService.bulkUpdateTask(req, res, body);
  }

  @Patch("/:id")
  async updateTaskDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: UpdateTaskDto,
    @Param("id") id: string
  ): Promise<any> {
    return this.taskService.updateTaskDetails(req, res, id, body);
  }

  @Get("/:id")
  async getTaskDetail(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string
  ): Promise<any> {
    return await this.taskService.getTaskDetail(req, res, id);
  }

  @Patch("/:id/reassign")
  async TaskReassignment(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: TaskReassignDto,
  ): Promise<any> {
    return await this.taskService.taskReassign(req, res,body);
  }



  @Post("document-task-list")
  async getDocumentTaskList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<any> {
    return await this.taskService.getDocumentTaskList(req, res, param, body);
  }

  @Post("lock-unlock")
  async taskLockUnlock(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: { task_id: string }
  ): Promise<any>{
    return await this.taskService.taskLockAndUnlock(req, res, body);
  }
}
