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
import {
  CreateFileSettingsDto,
  UpdateFileSettingsDto,
} from "./dto/file-setting.dto";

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

  @Post("settings")
  async createFileSettings(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createFileSettingsDto: CreateFileSettingsDto[]
  ): Promise<any> {
    return await this.fileSettingsService.createFileSettings(
      req,
      res,
      createFileSettingsDto
    );
  }

  @Patch("settings")
  async updateFileSettings(
    @Req() req: Request,
    @Res() res: Response,
    @Body() updateFileSettingsDto: UpdateFileSettingsDto[]
  ): Promise<any> {
    return await this.fileSettingsService.updateFileSettings(
      req,
      res,
      updateFileSettingsDto
    );
  }

  @Get("settings-list-all")
  async listAllFileSettings(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.fileSettingsService.listAllsettings(req, res);
  }

  @Get("options-list-all")
  async listAllFileOptions(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.fileSettingsService.listAllFileOptions(req, res);
  }
}
