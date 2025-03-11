import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskMasterTable } from "../entities/task-master.entity";


@Injectable()
export class TaskMasterTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(TaskMasterTable)
    private readonly taskMasterRepository: Repository<TaskMasterTable>;

    async save(payload: TaskMasterTable): Promise<TaskMasterTable> {
        try {
            return await this.taskMasterRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: TaskMasterTable[]): Promise<TaskMasterTable[]> {
        try {
            return await this.taskMasterRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<TaskMasterTable>): Promise<any> {
        try {
            return await this.taskMasterRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<TaskMasterTable>): Promise<any> {
        try {
            return await this.taskMasterRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<TaskMasterTable>): Promise<any> {
        try {
            return await this.taskMasterRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findByIds(payload): Promise<any> {
      try {
          return await this.taskMasterRepository.findByIds(payload);
      } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
      }
    }
  
}