import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { DepartmentService } from "./department.service";
import { DepartmentCreationDTO, DepartmentUpdateDTO } from "./dto/department.dto";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionsGuard } from "../auth/permissions.guard";
import { Permissions } from "../auth/permissions.decorator";

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("department")
export class DepartmentController {
  constructor(private departmentService: DepartmentService) {}

  @Permissions("department:create")
  @Post()
  async createTeam(
    @Body() departmentCreateDto: DepartmentCreationDTO
  ): Promise<any> {
    return this.departmentService.createDepartment(departmentCreateDto);
  }

  @Permissions("department:view")
  @Get(":departmentId")
  async getTeam(@Param("departmentId") departmentId: number): Promise<any> {
    return this.departmentService.getDepartment(departmentId);
  }

  @Permissions("department:edit")
  @Patch(':departmentId')
  async editUserTeam(
    @Param('departmentId') departmentId: number,
    @Body() departmentUpdateDTO: DepartmentUpdateDTO,
  ): Promise<any> {
    return this.departmentService.editUserTeam(departmentUpdateDTO, departmentId);
  }

  @Permissions("department:view")
  @Post('list')
  async listTeams(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return this.departmentService.listTeams(paginationDto, searchInputDto);
  }
}
