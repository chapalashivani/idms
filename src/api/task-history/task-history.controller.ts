import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/guard/auth.guard';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { TaskHistoryService } from './task-history.service';

@Controller('task-history')
@UseGuards(AuthGuard)
export class TaskHistoryController {
  constructor(private readonly taskHistoryService: TaskHistoryService) {}

  @UseGuards(AuthGuard)
  @Post("list")
  async listTaskHistory(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskHistoryService.listTaskHistory(req, res, param, body);
  }


}
