import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskTable } from "../entities/task.entity";


@Injectable()
export class TaskTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(TaskTable)
    private readonly taskRepository: Repository<TaskTable>;

    async save(payload: TaskTable): Promise<TaskTable> {
        try {
            return await this.taskRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: TaskTable[]): Promise<TaskTable[]> {
        try {
            return await this.taskRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async count(query: FindManyOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.count(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findByIds(payload): Promise<any> {
      try {
          return await this.taskRepository.findByIds(payload);
      } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
      }
    }
  
}