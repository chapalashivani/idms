import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { EntitySettingService } from "./entity-setting.service";
import { EntityCreationDTO, EntityUpdateDTO,EntityPermissionsUpdateDTO } from "./dto/entity-setting.dto";


@Controller("entity-setting")
@UseGuards(AuthGuard)
export class EntitySettingController {
  constructor(private entitySettingService: EntitySettingService) {}

  @Post()
  async createEntitySetting(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: EntityCreationDTO
  ): Promise<any> {
    return this.entitySettingService.createEntitySetting(req,res,body);
  }
  @Get("/file-folder/permission-setting")
  async getFileFolderPermissions(
    @Req() req: Request,
    @Res() res: Response,
    ): Promise<any> {
    return this.entitySettingService.getFileFolderPermissions(req,res);
  }
  
  @Get("/:id")
  async getEntitySetting(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.entitySettingService.getEntitySetting(req,res);
  }

  @Patch('/:id')
  async editEntitySetting(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: EntityUpdateDTO,
  ): Promise<any> {
    return this.entitySettingService.updateEntitySetting(req,res,body);
  }

  @Post('list')
  async listEntitySetting(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.entitySettingService.listEntitySettings(req,res,param, body);
  }

  @Delete('/:id')
  async deleteEntitySetting(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string
  ):Promise<any>{
    return this.entitySettingService.deleteEntitySetting(req, res)
  }

  @Post('update-permissions')
  async updateEntityPermissions(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: EntityPermissionsUpdateDTO,
  ) {
    return this.entitySettingService.updateEntityPermissions(req,res, body);
  }

  @Post('folder-permissions-update')
  async updateEntityFolderPermissions(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: EntityPermissionsUpdateDTO,
  ) {
    return this.entitySettingService.updateEntityFolderPermissions(req,res, body);
  }

  @Get("/file-folder/permissions/:id")
  async getEntitySettingPermissions(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.entitySettingService.getEntitySettingPermissions(req,res);
  }

}
