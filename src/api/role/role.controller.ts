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
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

// @UseGuards(JwtAuthGuard)
@Controller("roles")
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  async addRole(@Body() roleCreationDto: RoleDetailsDTO) {
    return this.roleService.addRole(roleCreationDto);
  }

  @Patch(":id")
  async editRole(
    @Param("id") roleId: number,
    @Body() roleEditDto: RoleEditDTO
  ) {
    return this.roleService.updateRole(roleId, roleEditDto);
  }

  @Post("list")
  async listRoles(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return this.roleService.listRole(paginationDto, searchInputDto);
  }

  @Get(":id")
  async getRole(@Param("id") roleId: number) {
    return this.roleService.getRoleWithPermissions(roleId);
  }
}
