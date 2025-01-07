import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FolderService } from "./folder.service";
import {
  CreateFolderDto,
  CreateManualFolderDto,
  DownloadDocumentDto,
  DownloadFolderDto,
  FileUploadDTO,
  FindFieldDto,
  FolderRenameDto,
  MoveDto,
} from "./dto/folder.dto";
import { UpdateFolderPropertiesDTO } from "./dto/folder.dto";
import { ConfigService } from "@nestjs/config";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { EntityType } from "src/common/entities/entity-settings.entity";

@Controller("folder")
@UseGuards(AuthGuard)

export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  @Post()
  async createFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateFolderDto
  ): Promise<any> {
    return this.folderService.createFolder(req, res);
  }

  @Post("field-list")
  async findField(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FindFieldDto
  ): Promise<any> {
    return this.folderService.findFieldNames(req, res);
  }

  @Post("upload-file")
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FileUploadDTO,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    return this.folderService.uploadFile(req, res);
  }

  @Post("move")
  async moveFilesOrFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MoveDto
  ) {
    return this.folderService.moveFileOrFolder(req, res);
  }

  @Post("copy")
  async copyFilesOrFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MoveDto
  ) {
    return this.folderService.copyFileOrFolder(req, res);
  }

  @Get("/:id")
  async getFolderInfo(@Req() req: Request, @Res() res: Response) {
    return this.folderService.getFolderInfo(req, res);
  }

  @Post("list")
  async listFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.folderService.listFolders(req, res);
  }

  // Rename Folder and Document
  @Post("rename/:id")
  async renameFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FolderRenameDto
  ) {
    return this.folderService.renameFolder(req, res);
  }

  // Create Manual Folder and Document
  @Post("/manual-folder")
  @UseInterceptors(FilesInterceptor("files", 10))
  async createNewFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateManualFolderDto,
    @UploadedFiles() files?: Array<Express.Multer.File>
  ): Promise<any> {
    return this.folderService.createManualFolder(req, res);
  }

  // update folder properties for folder and document
  @Patch("/:id")
  async updateFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: UpdateFolderPropertiesDTO
  ): Promise<any> {
    return this.folderService.folderProperties(req, res);
  }


  @Post('/download-file')
  async downloadFile(
  @Req() req: Request, 
  @Res() res: Response,
  @Body() body:DownloadDocumentDto
  ): Promise<any> {
    return await this.folderService.downloadFile(req, res);
  }

  @Post("/download-folder")
  async downloadFolder(
    @Req() req:Request,
    @Res() res:Response,
    @Body() body: DownloadFolderDto): Promise<any> {
      await this.folderService.downloadFolder(req, res,EntityType.FOLDER);
    }

}



