import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { FileSettingsService } from "./file-settings.service";
import {UpdateFileOptionsDto} from "./dto/file-setting.dto";

@Controller("file-settings")
@UseGuards(AuthGuard)
export class FileSettingsController {
  constructor(private readonly fileSettingsService: FileSettingsService) {}

  @Post("options")
  async createFileOptions(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ): Promise<any> {
    return await this.fileSettingsService.createFileOptions(req, res, body);
  }
    

  @Get("options-list-all")
  async listAllFileOptions(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.fileSettingsService.listAllFileOptions(req, res);
  }

  @Post("select-file-options")
  async selectFileOptions(
    @Req() req: Request,
    @Res() res: Response,
    @Body() updateFileOptionsDto:UpdateFileOptionsDto
  ): Promise<any> {
    return await this.fileSettingsService.selectFileOptions(req, res);
  }
}
