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
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.findOne(query);
        } catch (err) {
            throw new CustomError({ code: 11004, error: err?.message });
        }
    }

    async find(query: FindManyOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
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