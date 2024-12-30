import { Account } from "src/common/entities/account.entity";
import { EditAccountDTO } from "./dto/account.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { MailService } from "../mail/mail.service";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { Request, Response } from "express";
import { SearchInputDto } from "src/utility/search/search.input.dto";
export declare class AccountService {
    private readonly accountDbService;
    private readonly roleDbService;
    private readonly departmentDbService;
    private readonly i18n;
    private mailService;
    constructor(accountDbService: AccountDbService, roleDbService: RoleDbService, departmentDbService: DepartmentDbService, i18n: I18nIdmsService, mailService: MailService);
    editAccount(req: Request, res: Response, accountId: string, editAccountDTO: EditAccountDTO): Promise<any>;
    getAccount(req: Request, res: Response, accountId: string): Promise<any>;
    listAccounts(req: Request, res: Response, param: SearchInputDto, body: any): Promise<Response<any, Record<string, any>>>;
    getUserByUsername(name: string): Promise<any>;
    private generateUniqueUsername;
    private usernameExists;
    findAccountByEmail(email: string): Promise<Account>;
}
