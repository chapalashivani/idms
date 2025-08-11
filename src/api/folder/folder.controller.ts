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
  shareFolderDtO,
  saveLinkedFolderDto,
  AdvanceSearchDto,
  AddFileMarkerDto,
  removeLinkedFolderDto,
  DupFileUploadDTO,
  MoveFileDTO,
  SubClaimantListDto,
  FullTreeListDto,
  DuplicateFileDto,
  MailFileUploadDTO,
  checkFileNumberExistDto
} from "./dto/folder.dto";
import { UpdateFolderPropertiesDTO } from "./dto/folder.dto";
import { ConfigService } from "@nestjs/config";
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { EntityType } from "src/common/entities/entity-settings.entity";

@Controller("folder")
export class FolderController {
  constructor(private readonly folderService: FolderService) { }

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

  @Post("division-list")
  async findDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ): Promise<any> {
    return this.folderService.findDivisionNames(req, res);
  }

  @Post("check-file-number")
  async checkFileNumberExist(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: checkFileNumberExistDto
  ): Promise<any> {
    return this.folderService.checkFileNumberExist(req, res);
  }

  @Get("marked-page/:id")
  async findMarkedPage(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return this.folderService.getMarkedPages(req, res);
  }

  @Post("upload-file")
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: "file", maxCount: 1 },
      { name: "redact", maxCount: 1 },
    ])
  )
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FileUploadDTO,
    // @UploadedFile() file: Express.Multer.File,
    // @UploadedFile() redact: Express.Multer.File
    @UploadedFiles() files: { file?: Express.Multer.File[]; redact?: Express.Multer.File[] }
  ): Promise<any> {
    return this.folderService.uploadFile(req, res);
  }

  @Post("move-file")
  @UseGuards(AuthGuard)
  async moveFileToFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MoveFileDTO,
  ): Promise<any> {
    return this.folderService.moveFileToFolder(req, res);
  }

  @Post("duplicate-file")
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: "file", maxCount: 1 },
      { name: "redact", maxCount: 1 },
    ])
  )
  async DuplicateFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DupFileUploadDTO,
    @UploadedFiles() files: { file?: Express.Multer.File[]; redact?: Express.Multer.File[] }
  ): Promise<any> {
    return this.folderService.duplicateFile(req, res);
  }

  // @Post("move")
  // @UseGuards(AuthGuard)
  // async moveFilesOrFolder(
  //   @Req() req: Request,
  //   @Res() res: Response,
  //   @Body() body: MoveDto
  // ) {
  //   return this.folderService.moveFileOrFolder(req, res);
  // }

  @Post("move")
  @UseGuards(AuthGuard)
  async moveFilesOrFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MoveDto
  ) {
    return this.folderService.moveFileOrFolder(req, res);
  }

  @Post("copy")
  @UseGuards(AuthGuard)
  async copyFilesOrFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MoveDto
  ) {
    return this.folderService.copyFileOrFolder(req, res);
  }

  @Get("/:id")
  @UseGuards(AuthGuard)
  async getFolderInfo(@Req() req: Request, @Res() res: Response) {
    return this.folderService.getFolderInfo(req, res);
  }

  @Get("/pdf-viewer/:id")
  async getFolder(@Req() req: Request, @Res() res: Response) {
    return this.folderService.getFolderInfo(req, res);
  }

  @Get("/:id/full-tree")
  @UseGuards(AuthGuard)
  async getFullFolderInfo(@Req() req: Request, @Res() res: Response) {
    return this.folderService.getFullFolderInfo(req, res);
  }

  @Post("/full-tree")
  @UseGuards(AuthGuard)
  async getFullTreeInfo(@Req() req: Request, @Res() res: Response, @Body() body: FullTreeListDto) {
    return this.folderService.getFullTreeInfo(req, res, body);
  }

  @Post("list")
  @UseGuards(AuthGuard)
  async listFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.folderService.listFolders(req, res);
  }

  @Post("linked-folder/list")
  @UseGuards(AuthGuard)
  async linkedFolderList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.folderService.linkedFolderLists(req, res, param, body);
  }

  @Post("duplicate-folder-link/list")
  @UseGuards(AuthGuard)
  async duplicateFolderToLinkLists(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ){
    return this.folderService.duplicateFolderToLinkLists(req, res, param, body);
  }

  @Post("advance-search/list")
  @UseGuards(AuthGuard)
  async advanceSearchFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: AdvanceSearchDto
  ) {
    return this.folderService.advanceSearch(req, res);
  }

  @Post("save-linked-folder")
  @UseGuards(AuthGuard)
  async saveLinkedFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: saveLinkedFolderDto
  ) {
    return this.folderService.saveLinkedFolder(req, res);
  }

  @Patch("remove-linked-folder/:id")
  @UseGuards(AuthGuard)
  async RemoveLinkedFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: removeLinkedFolderDto
  ) {
    return this.folderService.removeLinkedFolder(req, res);
  }

  // Rename Document
  @Post("rename/:id")
  @UseGuards(AuthGuard)
  async renameFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FolderRenameDto
  ) {
    return this.folderService.renameDocument(req, res);
  }

  // Create Manual Folder and Document
  @Post("/manual-temp-folder")
  @UseGuards(AuthGuard)
  @UseInterceptors(FilesInterceptor("files", 10))
  async createNewFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @UploadedFiles() files?: Array<Express.Multer.File>
  ): Promise<any> {
    return this.folderService.createTempFolder(req, res);
  }

  @Post("/manual-folder")
  @UseGuards(AuthGuard)
  @UseInterceptors(FilesInterceptor("files", 10))
  async createNewFolder1(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateManualFolderDto,
    @UploadedFiles() files?: Array<Express.Multer.File>
  ): Promise<any> {
    return this.folderService.createManualFolder(req, res);
  }

  @Delete("/manual-folder/:id")
  @UseGuards(AuthGuard)
  async deleteManualFolder(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.folderService.deleteManualFolder(req, res);
  }

  // update folder properties for folder and document
  @Patch("/:id")
  @UseGuards(AuthGuard)
  async updateFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: UpdateFolderPropertiesDTO
  ): Promise<any> {
    return this.folderService.folderProperties(req, res);
  }



  @Post('/download-file')
  @UseGuards(AuthGuard)
  async downloadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DownloadDocumentDto
  ): Promise<any> {
    return await this.folderService.downloadFile(req, res);
  }

  @Post("/download-folder")
  @UseGuards(AuthGuard)
  async downloadFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DownloadFolderDto): Promise<any> {
    await this.folderService.downloadFolder(req, res, EntityType.FOLDER);
  }

  @Post('/share-folder/:id')
  @UseGuards(AuthGuard)
  async shareFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: shareFolderDtO
  ): Promise<any> {
    return this.folderService.shareFolder(req, res)
  }

  @Post('/add-file-mark/:id')
  @UseGuards(AuthGuard)
  async addFileMark(
    @Req() req:Request,
    @Res() res:Response,
    @Body() body:AddFileMarkerDto
  ):Promise<any>{
    return this.folderService.addFileMarkerToFolder(req,res);
  }
  
  @Get('chronological-order/:id')
  @UseGuards(AuthGuard)
  async chronologicalOrder(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.folderService.chronologicalOrder(req, res)
  }

  @Get('list-file-marks/:id')
  @UseGuards(AuthGuard)
  async listFileFolder(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.folderService.listFileMarksForFolder(req, res)
  }

  @Get('basic-info/:id')
  @UseGuards(AuthGuard)
  async getBasicInfoDetails(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.folderService.getBasicInfoDetails(req, res)
  }


  @Post("sub-claimant/list")
  @UseGuards(AuthGuard)
  async subClaimantList(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: SubClaimantListDto
  ) {
    return this.folderService.listSubClaimant(req, res);
  }


  @Post("service-provider/list")
  @UseGuards(AuthGuard)
  async serviceProviderList(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: SubClaimantListDto
  ) {
    return this.folderService.serviceProviderList(req, res);
  }

  @Get("document-path/:id")
  @UseGuards(AuthGuard)
  async folderPath(
    @Req() req:Request,
    @Res() res:Response,
  ){
    return this.folderService.documentpath(req,res);
  }

  @Patch("freeze/:id")
  @UseGuards(AuthGuard)
  async lockClaimFOlder(
    @Req() req:Request,
    @Res() res:Response
  ){
    return this.folderService.lockClaimFolder(req,res)
  }

  @Post("duplicate-folder")
  @UseGuards(AuthGuard)
  async duplicateFolder(
    @Req() req:Request,
    @Res() res:Response,
    @Body() body: DuplicateFileDto
  ) {
    return this.folderService.duplicateFolder(req,res, body)
  }

  @Get("duplicate-folder/:id")
  @UseGuards(AuthGuard)
  async duplicateFolderList(
    @Req() req: Request,
    @Res() res:Response,
  ) {
    return this.folderService.duplicatedFolderList(req,res)
  }

  @Post("upload-mail-file")
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: "file" },
      { name: "redact" },
    ])
  )
  async uploadMailFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MailFileUploadDTO,
    @UploadedFiles() files: { file?: Express.Multer.File[]; redact?: Express.Multer.File[] }
  ) {
    return this.folderService.uploadFileTempWithUniqueNumber(req, res,body);
  }

  @Get("/document-tasks/:id")
  @UseGuards(AuthGuard)
  async getDocumentTasks(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.folderService.getDocumentTasks(req, res);
  }
}



