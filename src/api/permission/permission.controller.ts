import { Body, Controller, Post, Query, UseGuards } from "@nestjs/common";
import { PermissionService } from "./permission.service";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { JwtAuthGuard } from "src/guard/jwt-auth.guard";

// @UseGuards(JwtAuthGuard)
@Controller("permissions")
export class PermissionController {
	constructor(private readonly permissionsService: PermissionService) {}

	@Post()
  async listPermissions(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return await this.permissionsService.listPermissions(paginationDto, searchInputDto);
  }
}
