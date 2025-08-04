import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { DivisionService } from './division.service';
import { CheckUserDTO, DivisionActiveOrInactveDto, DivisionCreationDTO, DivisionUpdateDTO } from './dto/division.dto';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { AuthGuard } from 'src/guard/auth.guard';

@Controller('division')
@UseGuards(AuthGuard)
export class DivisionController {
  constructor(private readonly divisionService: DivisionService) { }

  @Post()
  async createDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DivisionCreationDTO
  ): Promise<any> {
    return this.divisionService.createDivision(req, res, body);
  }

  @Get("/:id")
  async getDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.divisionService.getDivision(req, res);
  }

  @Post("/active-inactive")
  async activeInactive(@Body() body: DivisionActiveOrInactveDto, @Req() req: Request, @Res() res: Response) {
    return this.divisionService.activeInactive(req, res, body);
  }

  @Delete('/:id')
  async deleteDivision(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    await this.divisionService.deleteDivision(req, res)
  }

  @Post('list')
  async listDivisions(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.divisionService.listDivisions(req, res, param, body);
  }

  @Post('active-inactive/list')
  async ActiveInactiveDivisionList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.divisionService.activeInactiveDivisionList(req, res, param, body);
  }

  @Post("user/division-list")
  @UseGuards(AuthGuard)
  async listUserByDepartment(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.divisionService.listUserByDivision(req, res, param, body);
  }

  @Post('document/user-list')
  @UseGuards(AuthGuard)
  async listUserByDocumentPermission(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.divisionService.DocumentAccountsList(req, res, param, body);
  }

  @Patch('/:id')
  async updateDivisionUsers(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DivisionUpdateDTO
  ): Promise<any> {
    await this.divisionService.editDivisionUsers(req, res, body)
  }


  @Post("check-user")
  async checkUserBeforeRemove(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body:CheckUserDTO): Promise<any> {
    return this.divisionService.checkUserBeforeRemove(req, res);
  }

}
