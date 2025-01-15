import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TreeRepository } from 'typeorm';
import { MarkedFiles } from "../entities/marked-files.entity";
@Injectable()
export class MarkedFileDbService {
    constructor(
        private readonly i18n: I18nIdmsService,
        @InjectRepository(MarkedFiles)
        private readonly MarkedFilesRepository: Repository<MarkedFiles>
    ) { }
   

    async save(payload: MarkedFiles): Promise<MarkedFiles> {
        try {
            return await this.MarkedFilesRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: MarkedFiles[]): Promise<MarkedFiles[]> {
        try {
            return await this.MarkedFilesRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: any): Promise<MarkedFiles> {
        try {
            let markedFiles = await this.MarkedFilesRepository.findOne(query);
            return markedFiles;
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<MarkedFiles>): Promise<any> {
        try {
            return await this.MarkedFilesRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAll(): Promise<any> {
        try {
            return await this.MarkedFilesRepository.find()
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<MarkedFiles>): Promise<any> {
        try {
            return await this.MarkedFilesRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}