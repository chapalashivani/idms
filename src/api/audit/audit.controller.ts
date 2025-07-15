import { Body, Controller, Get, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuditService } from "./audit.service";
import { Response, Request } from 'express';
import { AuditCreationDTO, MailAuditCreationDTO, MailFileProcessingAuditCreationDTO } from "./dto/audit.dto";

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
  ): Promise<any> {
    return this.auditService.getAuditsCsv(
      req,
      res,
      param,
      body
    );

  }

  @Post()
  async createAudit(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: AuditCreationDTO
  ): Promise<any> {
    return await this.auditService.createAudit(req, res, body);
  }

  @Post('mail-file-processing')
  async createAuditMailProcessing(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MailFileProcessingAuditCreationDTO
  ): Promise<any> {
    return await this.auditService.createAuditMailFileProcess(req, res, body);
  }

  @Post("mail")
  async createMailAudit(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MailAuditCreationDTO
  ): Promise<any> {
    return await this.auditService.createMailAudit(req, res, body);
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

  @UseGuards(AuthGuard)
  @Post("mail-file-processing/list")
  async listMailFileProcessing(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.auditService.listMailFileProcessing(req, res, param, body);
  }

  @UseGuards(AuthGuard) 
  @Post("outlook-mail/list")
  async outlookMail(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.auditService.outlookMailList(req, res, param, body);
  }
  
  @Get("outlook-mail/:id")
  @UseGuards(AuthGuard)
  async getOutlookMail(@Req() req: Request, @Res() res: Response) {
    return this.auditService.getOutLookMailInfo(req, res);
  }

  @Get("mail-file-processing/:id")
  @UseGuards(AuthGuard)
  async MailFileProcessingInfo(@Req() req: Request, @Res() res: Response) {
    return this.auditService.MailFileProcessingInfo(req, res);
  }


  @Get("file-processing/:id")
  @UseGuards(AuthGuard)
  async getFileProcessingInfo(@Req() req: Request, @Res() res: Response) {
    return this.auditService.getFileProcessingInfo(req, res);
  }
}
