import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { TaskAuditService } from "./task-audit.service";

@Controller("task-audit")
export class TaskAuditController {
  constructor(private taskAuditService: TaskAuditService) {}
  @UseGuards(AuthGuard)
  @Post("list")
  async listAudit(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.taskAuditService.listAudit(req, res, param, body);
  }

	@Get("/:id")
	async listTaskAudit(
		@Req() req: Request,
    @Res() res: Response,
	) {
		return this.taskAuditService.listTaskAudit(req,res)
	}
}
