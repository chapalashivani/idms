import { Body, Controller, Get, Param, Patch, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AccountDetailsDTO, EditAccountDTO, ForgotPasswordDto, SetPasswordDto, VerifyOtpDto,  } from "./dto/account.dto";
import { AccountService } from "./account.service";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { JwtAuthGuard } from "src/guard/jwt-auth.guard";
import { PermissionsGuard } from "src/guard/permissions.guard";
import { Permissions } from "src/guard/permissions.decorator";


@UseGuards( JwtAuthGuard, PermissionsGuard) 
@Controller("accounts")
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  // @Permissions("account:create")
  // @Post()
  // async addAdminUser(@Body() accountDetailsDTO: AccountDetailsDTO) {
  //   return this.accountService.addAccount(accountDetailsDTO);
  // }

  @Permissions("account:edit")
  @Patch(":id")
  async updateAccount(
    @Param("id") accountId: number,
    @Body() editAccountDTO: EditAccountDTO
  ): Promise<any> {
    return this.accountService.editAccount(accountId, editAccountDTO);
	}
  

  @Permissions("account:view")
	@Get(":id")
	async getAccount(
		@Param("id") accountId: number,
	): Promise<any> {
		return this.accountService.getAccount(accountId)
	}

  @Permissions("account:view")
	@Post('list')
  async listAccounts(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return this.accountService.listAccounts(paginationDto, searchInputDto);
  }

  @Post('forgot-password')
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto
  ) {
    return this.accountService.forGotPassword(forgotPasswordDto)
  }

  @Put('/password/:id')
  async setPassword(
    @Param('id') accountId: number,
    @Body() setPasswordDto: SetPasswordDto,
  ): Promise<any> {
    
    return await this.accountService.setPassword(accountId, setPasswordDto);
  }
}
