import { FindManyOptions, FindOneOptions } from "typeorm";
import { Account } from "../entities/account.entity";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
export declare class AccountDbService {
    private readonly i18n;
    constructor(i18n: I18nIdmsService);
    private readonly accountRepository;
    save(payload: Account): Promise<Account>;
    findOne(query: FindOneOptions<Account>): Promise<any>;
    find(query: FindManyOptions<Account>): Promise<any>;
    findAndCount(query: FindManyOptions<Account>): Promise<any>;
}
