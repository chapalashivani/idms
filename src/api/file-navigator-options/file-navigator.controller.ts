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
  import { Request, Response } from "express";
  import { AuthGuard } from "src/guard/auth.guard";
  import { FileNavigatorOptionsService } from "./file-navigator.service";
  import { FileNavigatorOptionsDTO } from "./dto/file-navigator.dto";

  @Controller("file-navigator-options")
  @UseGuards(AuthGuard)
  export class FileNavigatorOptionsController {
    constructor(private fileNavigatorService: FileNavigatorOptionsService) { }
  
    @Post()
    async createFileNavigatorOptions(
      @Req() req: Request,
      @Res() res: Response,
      @Body() body: FileNavigatorOptionsDTO,
    ): Promise<any> {
      return this.fileNavigatorService.createFileNavigotorOptions(req, res);
    }
  
    @Get("/:id")
    async getFileNavigatorOptions(
      @Req() req: Request,
      @Res() res: Response): Promise<any> {
      return this.fileNavigatorService.getFileNavigatorOptions(req, res);
    }
  
    @Patch('/:id')
    async editFileNavigatorOptions(
      @Req() req: Request,
      @Res() res: Response,
      @Body() body: FileNavigatorOptionsDTO,
      @Param("id") id: string): Promise<any> {
      return this.fileNavigatorService.updateFileNavigatorOptions(req, res, body)
    }
  
    
  }
  