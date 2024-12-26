import { Body, Controller, Get, Param, Patch, Post, Put, Query, Req, Res, UseGuards } from "@nestjs/common";
import { EditAccountDTO  } from "./dto/account.dto";
import { AccountService } from "./account.service";
import { JwtAuthGuard } from "src/guard/jwt-auth.guard";
import { PermissionsGuard } from "src/guard/permissions.guard";
import { Permissions } from "src/guard/permissions.decorator";
import { Request,Response } from "express";
import { SearchInputDto } from "src/utility/search/search.input.dto";

// @UseGuards( JwtAuthGuard, PermissionsGuard) 
@Controller("accounts")
export class AccountController {
  constructor(private readonly accountService: AccountService) {}


  @Permissions("account:edit")
  @Patch("/:id")
  async updateAccount(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") accountId: string,
    @Body() editAccountDTO: EditAccountDTO
  ): Promise<any> {
    return this.accountService.editAccount(req,res,accountId, editAccountDTO);
	}
  

  @Permissions("account:view")
	@Get(":id")
	async getAccount(
    @Req() req: Request,
    @Res() res: Response,
		@Param("id") accountId: string,
	): Promise<any> {
		return this.accountService.getAccount(req,res,accountId)
	}

  @Permissions("account:view")
	@Post('list')
  async listAccounts(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.accountService.listAccounts(req,res,param, body);
  }

}
