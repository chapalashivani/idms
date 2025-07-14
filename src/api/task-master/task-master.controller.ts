import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { TaskMasterService } from "./task-master.service";
import {
  CreateTaskMasterDto,
  DeleteTaskMasterDto,
  UpdateTaskMasterDto,
} from "./dto/task-master.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { Response } from 'express';


@Controller("task-master")
@UseGuards(AuthGuard)
export class TaskMasterController {
  constructor(
    private readonly taskMasterService: TaskMasterService,
    private readonly i18n: I18nIdmsService,
  ) {}
  @Post()
  async createTaskMaster(
    @Req() req: Request,
    @Res() response: Response,
    @Body() body: CreateTaskMasterDto
  ) {
    try {
      const task_master = await this.taskMasterService.createTaskMaster(req, body);

      return response.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "Task Master" },
          "en",
          { id: task_master }
        )
      );
    } catch (error) {
      return response.status(400).send(
        this.i18n.handleError(error?.message, "en")
      );
    }
  }

  @Post("list")
  async getListAll(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskMasterService.getListAll(req, res, param, body);
  }

  @Get("/:id")
  async getTaskMaster(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string
  ): Promise<any> {
    return await this.taskMasterService.getTaskMaster(req, res, id);
  }

  @Delete("/:id")
  async deleteTaskMaster(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string
  ) {
    return this.taskMasterService.deleteTaskMaster(req, res, id);
  }

  @Patch("/:id")
  async updateTaskMaster(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: UpdateTaskMasterDto,
    @Param("id") id: string
  ): Promise<any> {
    return this.taskMasterService.updateTaskMaster(req, res, id, body);
  }
}
