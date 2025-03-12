import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository,FindOptionsWhere } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskHistory } from "../entities/task-history.entity";

@Injectable()
export class TaskHistoryDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(TaskHistory)
    private readonly taskHistoryDbServcie: Repository<TaskHistory>;

    async save(payload: TaskHistory): Promise<TaskHistory> {
        // try {
            return await this.taskHistoryDbServcie.save(payload);
        // } catch (err) {
            // throw new CustomError({code:11004,error:err?.message})
        // }
    }

    async findOne(query: FindOneOptions<TaskHistory>): Promise<any> {
        try {
            return await this.taskHistoryDbServcie.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<TaskHistory>): Promise<any> {
        try {
            return await this.taskHistoryDbServcie.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async delete(query: FindOptionsWhere<TaskHistory>): Promise<any> {
        try {
            return await this.taskHistoryDbServcie.delete(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<TaskHistory>): Promise<any> {
        try {
            return await this.taskHistoryDbServcie.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}