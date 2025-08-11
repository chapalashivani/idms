import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TreeRepository } from 'typeorm';
import { MarkedPage } from "../entities/marked-page.entity";
@Injectable()
export class MarkedPageDbService {
    constructor(
        private readonly i18n: I18nIdmsService,
        @InjectRepository(MarkedPage)
        private readonly MarkedPageRepository: Repository<MarkedPage>
    ) { }
   

    async save(payload: MarkedPage): Promise<MarkedPage> {
        try {
            return await this.MarkedPageRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: MarkedPage[]): Promise<MarkedPage[]> {
        try {
            return await this.MarkedPageRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: any): Promise<MarkedPage> {
        try {
            let markedFiles = await this.MarkedPageRepository.findOne(query);
            return markedFiles;
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<MarkedPage>): Promise<any> {
        try {
            return await this.MarkedPageRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAll(): Promise<any> {
        try {
            return await this.MarkedPageRepository.find()
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<MarkedPage>): Promise<any> {
        try {
            return await this.MarkedPageRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async count(query: FindManyOptions<MarkedPage> | any): Promise<number> {
        try {
            return await this.MarkedPageRepository.count(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}