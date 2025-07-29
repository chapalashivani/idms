import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { DepartmentService } from "./department.service";
import { DepartmentCreationDTO, DepartmentUpdateDTO } from "./dto/department.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";


@Controller("department")
@UseGuards(AuthGuard)
export class DepartmentController {
  constructor(private departmentService: DepartmentService) {}

  @Post()
  async createDepartment(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DepartmentCreationDTO
  ): Promise<any> {
    return this.departmentService.createDepartment(req,res,body);
  }

  @Get('list-all')
  async listAllDepartments(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.departmentService.listAllDepartments(req,res)
  }

  @Get('role/list-all')
  async listDepartmentsForRole(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.departmentService.listAllDepartmentsForRole(req,res)
  }

  @Get("/:id")
  async getDepartment(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.departmentService.getDepartment(req,res);
  }

  @Patch('/:id')
  async editDepartment(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: DepartmentUpdateDTO,
  ): Promise<any> {
    return this.departmentService.updateDepartment(req,res,body);
  }

  @Delete('/:id')
    async deleteDepartment(
      @Req() req: Request,
      @Res() res: Response,
    ): Promise<any> {
      await this.departmentService.deleteDepartment(req, res)
    }

  @Post('list')
  async listDepartments(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.departmentService.listDepartments(req,res,param, body);
  }


}
