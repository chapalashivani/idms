import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Status } from "../entities/status.entity";
import { FindManyOptions, Repository } from "typeorm";

@Injectable()
export class StatusDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Status)
    private readonly statusRepository: Repository<Status>;

    async findAndCount(query: FindManyOptions<Status>): Promise<any> {
        try {
            return await this.statusRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({ code: 11004, error: err?.message });
        }
    }

    async find(query: FindManyOptions<Status>): Promise<any> {
        try {
            return await this.statusRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindManyOptions<Status>): Promise<any> {
        try {
            return await this.statusRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}
