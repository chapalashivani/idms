import { Body, Controller, Get, Param, Patch, Post, Put, Query, Req, Res, UseGuards } from "@nestjs/common";
import { EditAccountDTO, EditFirstLoginDTO, UpdateActiveOrInactiveDto } from "./dto/account.dto";
import { AccountService } from "./account.service";
import { Request, Response } from "express";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";

@Controller("accounts")
export class AccountController {
  constructor(private readonly accountService: AccountService) { }


  @Patch("/:id")
  @UseGuards(AuthGuard)
  async updateAccount(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") accountId: string,
    @Body() editAccountDTO: EditAccountDTO
  ): Promise<any> {
    return this.accountService.editAccount(req, res, accountId, editAccountDTO);
  }

  @Patch("/first-login/:id")
  @UseGuards(AuthGuard)
  async update(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") accountId: string,
    @Body() editFirstLoginDTO: EditFirstLoginDTO
  ): Promise<any> {
    return this.accountService.editIsFirstLogin(req, res, accountId, editFirstLoginDTO);
  }


  @Get(":id")
  @UseGuards(AuthGuard)
  async getAccount(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") accountId: string,
  ): Promise<any> {
    return this.accountService.getAccount(req, res, accountId)
  }


  @Post('list')
  @UseGuards(AuthGuard)
  async listAccounts(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.accountService.listAccounts(req, res, param, body);
  }

  @Post('export')
  @UseGuards(AuthGuard)
  async exportAccounts(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ): Promise<void> {
    try {
      const { stream, filename } = await this.accountService.exportAccounts(req, res, param);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Content-Type", "text/csv");
      res.send(stream);

    } catch (error) {
      res.status(400).send({ message: error.message });
    }


  }

  //By step
  @Post('document/user-list')
  @UseGuards(AuthGuard)
  async listUserByDocumentPermission(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.accountService.DocumentAccountsList(req, res, param, body);
  }
}
