import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { FolderNotesService } from "./folder-notes.service";
import {
  CreateFolderNotesDto,
  EditFolderNotesDto,
} from "./dto/folder-notes.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
@Controller("folder-notes")
@UseGuards(AuthGuard)
export class FolderNotesController {
  constructor(private readonly folderNotesService: FolderNotesService) {}

  @Post()
  async createFolderNotes(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createFolderNotesDto: CreateFolderNotesDto
  ): Promise<any> {
    return await this.folderNotesService.create(req, res, createFolderNotesDto);
  }

  @Patch("/:id")
  async updateFolderNotes(
    @Req() req: Request,
    @Res() res: Response,
    @Body() editFolderNotesDto: EditFolderNotesDto
  ): Promise<any> {
    return await this.folderNotesService.edit(req, res, editFolderNotesDto);
  }

	@Post('list')
	async listFolderNotes(
		@Req() req: Request,
		@Res() res: Response,
		@Query() param: SearchInputDto,
		@Body() body: any
	): Promise<any> {
		return await this.folderNotesService.listFolderNotes(req,res,param, body)
	}

	@Get("/:id")
	async getFolderNotes(
		@Req() req: Request,
		@Res() res: Response
	): Promise<any> {
		return await this.folderNotesService.getFolderNotes(req,res)
	}

  @Delete("/:id")
  async deleteFolderNotes(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.folderNotesService.deleteFolderNotes(req,res)
  }
}
