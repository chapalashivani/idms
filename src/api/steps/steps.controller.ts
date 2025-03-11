import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { StepsService } from "./steps.service";
// import { AuthGuard } from "@nestjs/passport";
import { CreateStepDto, DeleteStepDto } from "./dto/steps.dto";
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
    return this.stepsService.createStep(req, res, body);
  }

  @Post("list-all")
  async getStepList(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.stepsService.getStepList(req, res, param, body);
  }

  @Get()
  async getStep(
    @Req() req: Request,
    @Res() res: Response,
    @Query("id") param: string
  ) {
    return this.stepsService.getStep(req, res, param);
  }

  @Post("delete-step")
  async deleteStep(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: DeleteStepDto
  ) {
    return this.stepsService.deleteStep(req, res, body);
  }

  @Post("delete-all")
  async deleteAllSteps(@Req() req: Request, @Res() res: Response) {
    return this.stepsService.deleteAllSteps(req, res);
  }
}
