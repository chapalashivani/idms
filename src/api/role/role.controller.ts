import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { RoleService } from "./role.service";
import { RoleDetailsDTO, RoleEditDTO } from "./dto/role.dto";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { JwtAuthGuard } from "src/guard/jwt-auth.guard";
import { PermissionsGuard } from "src/guard/permissions.guard";
import { Permissions } from "src/guard/permissions.decorator";

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("roles")
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Permissions("role:create")
  @Post()
  async addRole(@Body() roleCreationDto: RoleDetailsDTO) {
    return this.roleService.addRole(roleCreationDto);
  }

  @Permissions("role:edit")
  @Patch(":id")
  async editRole(
    @Param("id") roleId: number,
    @Body() roleEditDto: RoleEditDTO
  ) {
    return this.roleService.updateRole(roleId, roleEditDto);
  }

  @Permissions("role:view")
  @Post("list")
  async listRoles(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return this.roleService.listRole(paginationDto, searchInputDto);
  }

  @Permissions("role:view")
  @Get(":id")
  async getRole(@Param("id") roleId: number) {
    return this.roleService.getRoleWithPermissions(roleId);
  }
}
