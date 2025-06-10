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
import { AuthGuard } from "src/guard/auth.guard";
import { PdfTimerService } from "./pdf-timer.service";
import { CreatePdfTimerDto, EditPdfTimerDto } from "./dto/pdf-time.dto";

@Controller("pdf-timer")
export class PdfTimerController {
  constructor(private readonly pdfTimerService: PdfTimerService) {}

  @UseGuards(AuthGuard)
  @Post()
  async createPdfEditorDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreatePdfTimerDto
  ) {
    return this.pdfTimerService.createPdfEditorDetails(req, res, body);
  }

  @Patch("/:id")
  async updatePdfEditorDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: EditPdfTimerDto
  ): Promise<any> {
    return await this.pdfTimerService.updatePdfEditorDetails(req, res, id, body);
  }
}
