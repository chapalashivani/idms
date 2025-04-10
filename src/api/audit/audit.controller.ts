import { Body, Controller, Get, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuditService } from "./audit.service";
import { Response, Request } from 'express';
import { AuditCreationDTO } from "./dto/audit.dto";

@Controller("audit")
export class AuditController {
	constructor(private auditService: AuditService) {}
  @UseGuards(AuthGuard)
  @Post("list")
  async listAudit(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.auditService.listAudit(req, res, param, body);
  }

  @UseGuards(AuthGuard)
  @Post("export")
  async exportDepartmentsToCsv(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    const { stream, filename, format } = await this.auditService.getAuditsCsv(
      req,
      res,
      param,
      body
    );

    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    if (format === "pdf") {
      res.setHeader("Content-Type", "application/pdf");
      res.send(stream);
    } else {
      res.setHeader("Content-Type", "text/csv");
      res.send(stream);
    }
  }

  @Post()
  async createAudit(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: AuditCreationDTO
  ): Promise<any> {
    return await this.auditService.createAudit(req, res, body);
  }

  @UseGuards(AuthGuard)
  @Post("file-processing/list")
  async listFileProcessing(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.auditService.listFileProcessing(req, res, param, body);
  }

  @Get("file-processing/:id")
  @UseGuards(AuthGuard)
  async getFileProcessingInfo(@Req() req: Request, @Res() res: Response) {
    return this.auditService.getFileProcessingInfo(req, res);
  }
}
