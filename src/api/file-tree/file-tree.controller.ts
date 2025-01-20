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
import { FileTreeService } from "./file-tree.service";
import {
  CreateFileTreeSettingsDto,
  UpdateFileTreeSettingsDto,
} from "./dto/folder-tree.dto";

@Controller("file-tree")
@UseGuards(AuthGuard)
export class FileTreeController {
  constructor(private readonly fileTreeService: FileTreeService) {}

  @Post("options")
  async createFileTreeOptions(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ): Promise<any> {
    return await this.fileTreeService.createFileTreeOptions(req, res, body);
  }

  @Post("settings")
  async createFileTreeSettings(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createFileTreeSettingsDto: CreateFileTreeSettingsDto[]
  ): Promise<any> {
    return await this.fileTreeService.createFileTreeSettings(
      req,
      res,
      createFileTreeSettingsDto
    );
  }

  @Patch("settings")
  async updateFileTreeSettings(
    @Req() req: Request,
    @Res() res: Response,
    @Body() updateFileTreeSettingsDto: UpdateFileTreeSettingsDto[]
  ): Promise<any> {
    return await this.fileTreeService.updateFileTreeSettings(
      req,
      res,
      updateFileTreeSettingsDto
    );
  }

  @Get("settings-list-all")
  async listAllFileTreeSettings(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.fileTreeService.listAllsettings(req, res);
  }

	@Get("options-list-all")
	async listAllFileTreeOptions(
		@Req() req: Request,
		@Res() res: Response
	): Promise<any> {
		return await this.fileTreeService.listAllFileTreeOptions(req, res)
	}
}
