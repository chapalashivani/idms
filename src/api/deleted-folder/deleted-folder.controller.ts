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
import { DeletedFolderService } from "./deleted-folder.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("deleted-folder")
@UseGuards(AuthGuard)
export class DeletedFolderController {
  constructor(private readonly deletedFolderService: DeletedFolderService) {}

  @Get("/:id")
  async getDeletedFolderById(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return this.deletedFolderService.getDeletedFolderById(req, res);
  }

  @Post("/list")
  async getDeletedFolderList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<any> {
    return this.deletedFolderService.getDeletedFolderList(
      req,
      res,
      param,
      body
    );
  }

  @Post("/restore")
  async restoreDeletedFolder(
  	@Req() req: Request,
  	@Res() res: Response,
		@Body() body: any
  ): Promise<any> {
  	return this.deletedFolderService.restoreDeletedFolder(req, res, body);
  }
}
