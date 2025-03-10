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

  @Get("my-task")
  async getUserTaskList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto
  ) {
    return this.taskService.getUserTaskList(req, res, param);
  }

  @Patch("/:id")
    async updateTaskDetails(
      @Req() req: Request,
      @Res() res: Response,
      @Body() body: UpdateTaskDto,
      @Param("id") id: string
    ): Promise<any> {
      console.log("id", id)
      return this.taskService.updateTaskDetails(req, res, body);
    }
}
