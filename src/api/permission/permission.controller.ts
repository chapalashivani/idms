import { Body, Controller, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { PermissionService } from "./permission.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PermissionCreateDTO, PermissionEditDTO } from "./dto/permission.dto";
import { AuthGuard } from "src/guard/auth.guard";


@Controller("permission")
@UseGuards(AuthGuard)
export class PermissionController {
	constructor(private readonly permissionsService: PermissionService) {}

  @Post()
  async createPermission(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: PermissionCreateDTO
  ): Promise<any> {
    return this.permissionsService.createPermission(req,res,body);
  }


  @Get("/:id")
  async getPermission(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.permissionsService.getPermission(req,res);
  }

  @Patch('/:id')
  async editRole(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: PermissionEditDTO,
  ): Promise<any> {
    return this.permissionsService.updatePermission(req,res,body);
  }

	@Post('/list')
  async listPermissions(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return await this.permissionsService.listPermissions(req,res,param, body);
  }

  @Get("")
  async getAllPermission(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.permissionsService.getAllPermission(req,res);
  }
}
