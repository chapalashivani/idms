import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { AutomaskTable } from "../entities/automask.entity";

@Injectable()
export class AutomaskTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(AutomaskTable)
    private readonly automaskRepository: Repository<AutomaskTable>;

    async save(payload: AutomaskTable): Promise<AutomaskTable> {
        try {
            return await this.automaskRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: AutomaskTable[]): Promise<AutomaskTable[]> {
        try {
            return await this.automaskRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<AutomaskTable>): Promise<any> {
        try {
            return await this.automaskRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<AutomaskTable>): Promise<any> {
        try {
            return await this.automaskRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<AutomaskTable>): Promise<any> {
        try {
            return await this.automaskRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findByIds(payload): Promise<any> {
      try {
          return await this.automaskRepository.findByIds(payload);
      } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
      }
    }
  
}