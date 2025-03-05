import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { Account } from "../entities/account.entity";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";

@Injectable()
export class AccountDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>;

    async save(payload: Account): Promise<Account> {
        try {
            return await this.accountRepository.save(payload);
        } catch (err) {
            console.log(err)
            console.log(err?.message)
            throw new CustomError({code:11004})
        }
    }

    async findOne(query: FindOneOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }

    async find(query: FindManyOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }

    async findAndCount(query: FindManyOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.findAndCount(query);
        } catch (err) {
            throw new Error(err?.driverError?.sqlMessage)
        }
    }
}