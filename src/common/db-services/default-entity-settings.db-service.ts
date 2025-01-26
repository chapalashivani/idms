import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { DefaultEntitySettingsTable } from "../entities/default-entity-settings.entity";

@Injectable()
export class DefaultEntitySettingsDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(DefaultEntitySettingsTable)
    private readonly defaultEntityStructureRepository: Repository<DefaultEntitySettingsTable>;

    async save(payload: DefaultEntitySettingsTable): Promise<DefaultEntitySettingsTable> {
        try {
            return await this.defaultEntityStructureRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: DefaultEntitySettingsTable[]): Promise<DefaultEntitySettingsTable[]> {
        try {
            return await this.defaultEntityStructureRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<DefaultEntitySettingsTable>): Promise<any> {
        try {
            return await this.defaultEntityStructureRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<DefaultEntitySettingsTable>): Promise<any> {
        try {
            return await this.defaultEntityStructureRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<DefaultEntitySettingsTable>): Promise<any> {
        try {
            return await this.defaultEntityStructureRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}