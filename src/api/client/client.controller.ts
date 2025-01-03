import { Body, Controller, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { ClientService } from "./client.service";


@Controller("client")
export class ClientController {
  constructor(private clientService: ClientService) {}

  @Post('list')
  async listClients(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.clientService.listClients(req,res);
  }
}
