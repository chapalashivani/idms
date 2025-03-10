import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository,FindOptionsWhere } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { taskHistory } from "../entities/task-history.entity";

@Injectable()
export class TaskHistoryDbServcie {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(taskHistory)
    private readonly fileMarksRepository: Repository<taskHistory>;

    async save(payload: taskHistory): Promise<taskHistory> {
        try {
            return await this.fileMarksRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<taskHistory>): Promise<any> {
        try {
            return await this.fileMarksRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<taskHistory>): Promise<any> {
        try {
            return await this.fileMarksRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async delete(query: FindOptionsWhere<taskHistory>): Promise<any> {
        try {
            return await this.fileMarksRepository.delete(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<taskHistory>): Promise<any> {
        try {
            return await this.fileMarksRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}