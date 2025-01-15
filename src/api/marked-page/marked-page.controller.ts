import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { MarkedPageService } from "./marked-page.service";
import { AddFileMarkerDto, FindFieldDto } from "../folder/dto/folder.dto";
import { MarkedPageCreateDTO, MarkedPageDTO, UpdateMarkedPageDTO } from "./dto/marked-page.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { AuthGuard } from "src/guard/auth.guard";


@Controller("marked-page")
@UseGuards(AuthGuard)
export class MarkedPageController {
  constructor(private readonly markedFileService: MarkedPageService) {}

  @Post("")
  async createMarkedPage(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MarkedPageCreateDTO
  ): Promise<any> {
    return this.markedFileService.create(req, res);
  }

  @Patch('/:id')
  async addPageMark(
    @Req() req:Request,
    @Res() res:Response,
    @Body() body:UpdateMarkedPageDTO
  ):Promise<any>{
    return this.markedFileService.updatePageMark(req,res);
  }

  @Delete('/:id')
  async removePageMark(
    @Req() req:Request,
    @Res() res:Response,
  ):Promise<any>{
    return this.markedFileService.removePageMark(req,res);
  }

  @Post("split-file")
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MarkedPageDTO,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    return this.markedFileService.uploadFile(req, res);
  }

  @Get("/:id")
  async MarkedPage(@Req() req: Request, @Res() res: Response): Promise<any> {
    return this.markedFileService.findOne(req, res);
  }

  @Get("/document/:id")
  async listDocumentSplittedFile(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return this.markedFileService.findDocumentSplit(req, res);
  }

  @Get("/document/open/:id")
  async openSplittedFile(@Req() req: Request, @Res() res: Response): Promise<any> {
    return this.markedFileService.openSplittedFile(req, res);
  }
}
