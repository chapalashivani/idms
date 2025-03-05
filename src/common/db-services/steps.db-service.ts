import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { StepsTable } from "../entities/steps.entity";

@Injectable()
export class StepsTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(StepsTable)
    private readonly stepsRepository: Repository<StepsTable>;

    async save(payload: StepsTable): Promise<StepsTable> {
        try {
            return await this.stepsRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: StepsTable[]): Promise<StepsTable[]> {
        try {
            return await this.stepsRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<StepsTable>): Promise<any> {
        try {
            return await this.stepsRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<StepsTable>): Promise<any> {
        try {
            return await this.stepsRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<StepsTable>): Promise<any> {
        try {
            return await this.stepsRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findByIds(payload): Promise<any> {
      try {
          return await this.stepsRepository.findByIds(payload);
      } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
      }
    }
  
}