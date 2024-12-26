import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { Account } from "../entities/account.entity";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";

@Injectable()
export class AccountDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>;

    async create(payload: Account): Promise<Account> {
        try {
            return await this.accountRepository.save(payload);
        } catch (err) {
            throw new BadGatewayException(
                this.i18n.getMessage("res.createdepartmentError"),
                {
                    cause: new Error(),
                    description: err?.driverError?.sqlMessage,
                }
            );
        }
    }

    async update(payload: Account): Promise<Account> {
        try {
            return await this.accountRepository.save(payload);
        } catch (err) {
            throw new BadGatewayException(
                this.i18n.getMessage("res.updatedepartmentError"),
                {
                    cause: new Error(),
                    description: err?.driverError?.sqlMessage,
                }
            );
        }
    }

    async findOne(query: FindOneOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.findOne(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }

    async find(query: FindManyOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.find(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }

    async findAndCount(query: FindManyOptions<Account>): Promise<any> {
        try {
            return await this.accountRepository.findAndCount(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }
}