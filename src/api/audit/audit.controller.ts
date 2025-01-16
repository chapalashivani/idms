import { Body, Controller, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuditService } from "./audit.service";
import { Response, Request } from 'express';

@UseGuards(AuthGuard)
@Controller("audit")
export class AuditController {
	constructor(private auditService: AuditService) {}
  @Post("list")
  async listAudit(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.auditService.listAudit(req, res, param, body);
  }

  @Post('export')
  async exportDepartmentsToCsv(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    const { csvStream, filename } = await this.auditService.getAuditsCsv(req, res, param, body);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    csvStream.pipe(res);
  }
}
