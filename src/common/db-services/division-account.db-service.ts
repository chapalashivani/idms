import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Division } from "../entities/division.entity";
import { DivisionAccountsTable } from "../entities/division-accounts.entity";

@Injectable()
export class DivisionAccountsTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(DivisionAccountsTable)
    private readonly divisionAccountsRepository: Repository<DivisionAccountsTable>;

    async save(payload: Division): Promise<DivisionAccountsTable> {
        try {
            return await this.divisionAccountsRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<DivisionAccountsTable>): Promise<any> {
        try {
            return await this.divisionAccountsRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<DivisionAccountsTable>): Promise<any> {
        try {
            return await this.divisionAccountsRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAll(query): Promise<any> {
        try {
            return await this.divisionAccountsRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<DivisionAccountsTable>): Promise<any> {
        try {
            return await this.divisionAccountsRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}