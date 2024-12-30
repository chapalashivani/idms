import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FolderPropertiesTable } from "../entities/folder-properties.entity";

@Injectable()
export class FolderPropertiesTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(FolderPropertiesTable)
    private readonly folderPropertiesRepository: Repository<FolderPropertiesTable>;

    async save(payload: FolderPropertiesTable): Promise<FolderPropertiesTable> {
        try {
            return await this.folderPropertiesRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: FolderPropertiesTable[]): Promise<FolderPropertiesTable[]> {
        try {
            return await this.folderPropertiesRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<FolderPropertiesTable>): Promise<any> {
        try {
            return await this.folderPropertiesRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<FolderPropertiesTable>): Promise<any> {
        try {
            return await this.folderPropertiesRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<FolderPropertiesTable>): Promise<any> {
        try {
            return await this.folderPropertiesRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}