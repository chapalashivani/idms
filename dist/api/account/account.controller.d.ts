import { EditAccountDTO } from "./dto/account.dto";
import { AccountService } from "./account.service";
import { Request, Response } from "express";
import { SearchInputDto } from "src/utility/search/search.input.dto";
export declare class AccountController {
    private readonly accountService;
    constructor(accountService: AccountService);
    updateAccount(req: Request, res: Response, accountId: string, editAccountDTO: EditAccountDTO): Promise<any>;
    getAccount(req: Request, res: Response, accountId: string): Promise<any>;
    listAccounts(req: Request, res: Response, param: SearchInputDto, body: any): Promise<Response<any, Record<string, any>>>;
}
