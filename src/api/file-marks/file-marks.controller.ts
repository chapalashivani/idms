import {
    Body,
    Controller,
    Delete,
    Get,
    HttpException,
    HttpStatus,
    NotFoundException,
    Param,
    Patch,
    Post,
    Query,
    Req,
    Res,
    UseGuards,
  } from "@nestjs/common";
  import { Request,Response } from "express";
  import { I18nIdmsService } from "../i18n/i18nIdms.service";
  import { plainToInstance } from "class-transformer";
  import { AuthGuard } from "src/guard/auth.guard";
  import { FileMarksService } from "./file-marks.service";
  import { CreateFileMarksDTO } from "./dto/file-marks.dto";
  import { SearchInputDto } from "src/utility/search/search.input.dto";


  @Controller("file-marks")
  @UseGuards(AuthGuard)
  export class FileMarksController {
  constructor(private fileMarksService: FileMarksService) {}
  
  @Post()
  async createFileMarks(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateFileMarksDTO,
    ): Promise<any> {
    return this.fileMarksService.createFileMark(req,res);
  }

  @Get("/:id")
  async getFileMark(
   @Req() req: Request,
   @Res() res: Response):Promise<any> {
    return this.fileMarksService.getFileMark(req, res);
  }

  @Post('/list')
  async listFileMarks(
    @Req() req:Request,
    @Res() res:Response,
    @Query() param: SearchInputDto,
    @Body() body: any):Promise<any>{
    return this.fileMarksService.listFileMarks(req,res,param,body);
  }

  @Patch('/:id')
  async editFileMarks(
    @Req() req:Request,
    @Res() res:Response,
    @Body() body:CreateFileMarksDTO,
    @Param("id") id: string):Promise<any>{
    return this.fileMarksService.editFileMark(req,res,body)
  }

  @Delete('/:id')
  async deleteFileMark(
    @Req() req:Request,
    @Res() res:Response,
  ):Promise<any>{
    await this.fileMarksService.deleteFileMark(req,res)
  }
  
   
   
  }
  