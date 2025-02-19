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
import { DrawerSettingsService } from "./drawer-settings.service";
import { CreateDrawerSettingsDto, UpdateDrawerSettingsDto } from "./dto/drawer-settings.dto";

@Controller("drawer-settings")
@UseGuards(AuthGuard)
export class DrawerSettingsController {
  constructor(private readonly drawerSettingsService: DrawerSettingsService) {}

  @Post("options")
  async createDrawerOptions(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ): Promise<any> {
    return await this.drawerSettingsService.createDrawerOptions(req, res, body);
  }

  @Post("settings")
  async createDrawerSettings(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createFileSettingsDto: CreateDrawerSettingsDto[]
  ): Promise<any> {
    return await this.drawerSettingsService.createDrawerSettings(
      req,
      res,
      createFileSettingsDto
    );
  }

  @Patch("settings")
  async updateDrawerSettings(
    @Req() req: Request,
    @Res() res: Response,
    @Body() updateFileSettingsDto: UpdateDrawerSettingsDto[]
  ): Promise<any> {
    return await this.drawerSettingsService.updateDrawerSettings(
      req,
      res,
      updateFileSettingsDto
    );
  }

  @Get("settings-list-all")
  async listAllDrawerSettings(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.drawerSettingsService.listAllsettings(req, res);
  }

  @Get("options-list-all")
  async listAllDrawerOptions(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.drawerSettingsService.listAllDrawerOptions(req, res);
  }
}
