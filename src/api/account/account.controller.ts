import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { AccountDetailsDTO, EditAccountDTO,  } from "./dto/account.dto";
import { AccountService } from "./account.service";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";

@Controller("accounts")
export class AccountController {
  constructor(private readonly accountService: AccountService) {}
  @Post()
  async addAdminUser(@Body() accountDetailsDTO: AccountDetailsDTO) {
    return this.accountService.addAccount(accountDetailsDTO);
  }

  @Patch(":id")
  async updateAccount(
    @Param("id") accountId: number,
    @Body() editAccountDTO: EditAccountDTO
  ): Promise<any> {
    return this.accountService.editAccount(accountId, editAccountDTO);
	}
  

	@Get(":id")
	async getAccount(
		@Param("id") accountId: number,
	): Promise<any> {
		return this.accountService.getAccount(accountId)
	}

	@Post('list')
  async listAccounts(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return this.accountService.listAccounts(paginationDto, searchInputDto);
  }
}
