import { Body, Controller, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { TaskMasterService } from "./task-master.service";
import {
  CreateTaskMasterDto,
  DeleteTaskMasterDto,
} from "./dto/task-master.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";

@Controller("task-master")
@UseGuards(AuthGuard)
export class TaskMasterController {
  constructor(private readonly taskMasterService: TaskMasterService) {}
  @Post()
  async createTaskMaster(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateTaskMasterDto
  ) {
    return this.taskMasterService.createTaskMaster(req, res, body);
  }

  @Get("list-all")
  async getListAll(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto
  ) {
    return this.taskMasterService.getListAll(req, res, param);
  }

  @Post("delete")
  async deleteTaskMaster(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DeleteTaskMasterDto
  ) {
    return this.taskMasterService.deleteTaskMaster(req, res, body);
  }

  @Patch("/:id")
  async updateTaskMaster(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateTaskMasterDto,
    @Param("id") id: string
  ): Promise<any> {
    console.log("id", id)
    return this.taskMasterService.updateTaskMaster(req, res, body);
  }
}
