import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository,FindOptionsWhere } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { PageMarker } from "../entities/page-marker.entity";

@Injectable()
export class PageMarkerDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(PageMarker)
    private readonly pageMarkerRepository: Repository<PageMarker>;

    async save(payload: PageMarker): Promise<PageMarker> {
        try {
            return await this.pageMarkerRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<PageMarker>): Promise<any> {
        try {
            return await this.pageMarkerRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<PageMarker>): Promise<any> {
        try {
            return await this.pageMarkerRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async delete(query: FindOptionsWhere<PageMarker>): Promise<any> {
        try {
            return await this.pageMarkerRepository.delete(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<PageMarker>): Promise<any> {
        try {
            return await this.pageMarkerRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}