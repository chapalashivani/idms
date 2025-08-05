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
import { AuthGuard } from "src/guard/auth.guard";
import { TimelineService } from "./timeline.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("timeline")
@UseGuards(AuthGuard)
export class TimelineController {
  constructor(private readonly timelineService: TimelineService) {}

  @Post("list")
  @UseGuards(AuthGuard)
  async listFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.timelineService.listFolders(req, res);
  }

  // @Get("chronological-order/:id")
  // @UseGuards(AuthGuard)
  // async chronologicalOrder(
  //   @Req() req: Request,
  //   @Res() res: Response
  // ): Promise<any> {
  //   return this.timelineService.chronologicalOrder(req, res);
  // }
}
