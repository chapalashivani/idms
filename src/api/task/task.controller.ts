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
import { CreateTaskDto, UpdateTaskDto } from "./dto/task.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";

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

  @Post("my-task/count")
  async getUserTaskCount(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskService.getUserTaskCount(req, res, param, body);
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

  @Post("docuemnt-task-list")
  async getDocumentTaskList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<any> {
    return await this.taskService.getDocumentTaskList(req, res, param, body);
  }
}
