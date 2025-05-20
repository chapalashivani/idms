import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { FolderTypeService } from "./folder-type.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("folder-type")
@UseGuards(AuthGuard)
export class FolderTypeController {
  constructor(private readonly folderTypeService: FolderTypeService) {}

  @Get("/list-all")
  async listAllFolderType(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return await this.folderTypeService.listAllFolderType(req, res);
  }

  @Get("/:id")
  async getPermission(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string
  ): Promise<any> {
    return this.folderTypeService.getFolderType(req, res);
  }

  @Post("/list")
  async listFolderType(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return await this.folderTypeService.listFolderType(req, res, param, body);
  }

  @Post('/list-department-folder-type')
  async listDepartmentFolderType(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ) {
    return await this.folderTypeService.listDepartmentFolderType(req, res, body);
  }

 
}
