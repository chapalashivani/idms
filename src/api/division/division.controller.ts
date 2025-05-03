import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { DivisionService } from './division.service';
import { DivisionCreationDTO, DivisionUpdateDTO, divisionUsersDto } from './dto/division.dto';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { AuthGuard } from 'src/guard/auth.guard';

@Controller('division')
@UseGuards(AuthGuard)
export class DivisionController {
  constructor(private readonly divisionService: DivisionService) {}
  @Post()
  async createDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DivisionCreationDTO
  ): Promise<any> {
    return this.divisionService.createDivision(req,res,body);
  }

  @Get('list-all')
  async listAllDivisions(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.divisionService.listAllDivisions(req,res)
  }

  @Get("/:id")
  async getDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.divisionService.getDivision(req,res);
  }

  @Patch('/:id')
  async editDivision(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: DivisionUpdateDTO,
  ): Promise<any> {
    return this.divisionService.updateDivision(req,res,body);
  }

  @Delete('/:id')
    async deleteDepartment(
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
    return this.divisionService.listDivisions(req,res,param, body);
  }

  @Post('/users')
  async getUsersByDivision(
    @Req() req:Request,
    @Res() res:Response,
    @Query() param: SearchInputDto,
    @Body() body: divisionUsersDto,
  ):Promise<any>{
    return this.divisionService.listUsersByDivision(req,res)
  }

}
