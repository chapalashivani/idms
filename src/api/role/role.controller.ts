import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { RoleService } from "./role.service";
import { DeleteRoleDTO, PermissionCreateDTO, RoleCreateDTO, RoleEditDTO } from "./dto/role.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";

@Controller("role")
@UseGuards(AuthGuard)
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  async createRole(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: RoleCreateDTO
  ): Promise<any> {
    return this.roleService.createRole(req,res,body);
  }


  @Get("/:id")
  async getRole(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.roleService.getRole(req,res);
  }

  @Patch('/:id')
  async editRole(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: RoleEditDTO,
  ): Promise<any> {
    return this.roleService.updateRole(req,res,body);
  }

  @Post('list')
  async listRoles(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.roleService.listRoles(req,res,param, body);
  }

  @Delete("/:id")
  async deleteRole(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: DeleteRoleDTO,
  ): Promise<any> {
    return this.roleService.deleteRole(req,res);
  }
}
