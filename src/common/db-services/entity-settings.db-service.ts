import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { EntitySettingsTable } from "../entities/entity-settings.entity";

@Injectable()
export class EntitySettingsTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(EntitySettingsTable)
    private readonly entityStructureRepository: Repository<EntitySettingsTable>;

    async save(payload: EntitySettingsTable): Promise<EntitySettingsTable> {
        try {
            return await this.entityStructureRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: EntitySettingsTable[]): Promise<EntitySettingsTable[]> {
        try {
            return await this.entityStructureRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<EntitySettingsTable>): Promise<any> {
        try {
            return await this.entityStructureRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<EntitySettingsTable>): Promise<any> {
        try {
            return await this.entityStructureRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<EntitySettingsTable>): Promise<any> {
        try {
            return await this.entityStructureRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}