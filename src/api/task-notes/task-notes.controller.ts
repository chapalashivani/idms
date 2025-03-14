import { Body, Controller, Delete, Get, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { TaskNotesService } from "./task-notes.service";
import { AuthGuard } from "src/guard/auth.guard";
import { EditTaskNotesDto, TaskNotesDTO } from "./dto/task-notes.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("task-notes")
export class TaskNotesController{
    constructor (private readonly taskNotesService:TaskNotesService){}

  @UseGuards(AuthGuard)
  @Post()
  async createTask(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: TaskNotesDTO
  ) {
    return this.taskNotesService.createTaskNotes(req, res,body);
  }

  @UseGuards(AuthGuard) 
  @Post("/list")
  async getTask(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskNotesService.listTaskNotes(req, res,param,body);
  }
  
  @UseGuards(AuthGuard)
  @Patch("/:id")
  async updateTaskNotes(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: EditTaskNotesDto
  ): Promise<any> {
    return await this.taskNotesService.edit(req, res,body);
  }

  @UseGuards(AuthGuard)
  @Get("/:id")
  async getTaskNote(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return await this.taskNotesService.getTaskNote(req, res);
  }
  
  @UseGuards(AuthGuard)
  @Delete("/:id")
  async deleteTaskNotes(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.taskNotesService.deleteTaskNotes(req,res)
  }



}