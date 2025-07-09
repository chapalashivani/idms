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
import { GroupsService } from "./groups.service";
import { PermissionCreateDTO, GroupCreateDTO, GroupEditDTO } from "./dto/groups.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { Request,Response } from "express";

@Controller("groups")
@UseGuards(AuthGuard)
export class GroupsController {
  constructor(private readonly groupService: GroupsService) {}

  @Post()
  async createGroup(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: GroupCreateDTO
  ): Promise<any> {
    return this.groupService.createGroup(req,res,body);
  }

  @Get("user/:id")
  async getUserGroup(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.groupService.getUserGroup(req,res);
  }

  @Get("/:id")
  async getGroup(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string): Promise<any> {
    return this.groupService.getGroup(req,res);
  }

  @Patch('/:id')
  async editGrouo(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: GroupEditDTO,
  ): Promise<any> {
    return this.groupService.updateGroup(req,res,body);
  }

  @Post('list')
  async listGroup(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.groupService.listGroup(req,res,param, body);
  }

  @Delete('/:id')
  async deleteGroup(
    @Req() req: Request,
    @Res() res: Response    
  ){
    return this.groupService.deleteGroup(req, res);
  }

}
