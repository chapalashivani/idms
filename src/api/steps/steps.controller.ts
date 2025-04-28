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
import { StepsService } from "./steps.service";
// import { AuthGuard } from "@nestjs/passport";
import { CreateStepDto, DeleteStepDto, UpdateStepDto } from "./dto/steps.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";

@Controller("steps")
export class StepsController {
  constructor(private readonly stepsService: StepsService) {}

  // Need to create steps
  @UseGuards(AuthGuard)
  @Post("create-step")
  async createStep(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateStepDto
  ) {
    return this.stepsService.createStep(req, res);
  }

  @Post("list-all")
  async getStepList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.stepsService.getStepList(req, res);
  }

  @Get("/:id")
  async getStep(
    @Req() req: Request,
    @Res() res: Response,
    @Query("id") param: string
  ) {
    return this.stepsService.getStep(req, res)
  }

  
  @Delete("delete-all")
  async deleteAllSteps(@Req() req: Request, @Res() res: Response,@Body() body:DeleteStepDto) {
    return this.stepsService.bulkDeleteStep(req, res);
  }

  @Delete("/:id")
  async deleteStep(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id :string
  ) {
    return this.stepsService.deleteStep(req, res);
  }

  

  @Patch("/:id")
  async editStep(
    @Req() req:Request,
    @Res() res:Response,
    @Body() body:UpdateStepDto,
    @Param("id") id: string
  ){
    return this.stepsService.updateStep(req,res)
  }

}
