import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Groups } from "../entities/group.entity";
import { LossType } from "../entities/loss-type.entity";

@Injectable()
export class LossDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(LossType)
    private readonly lossTypeRepository: Repository<LossType>;

    async save(payload: LossType): Promise<LossType> {
        try {
            return await this.lossTypeRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async update(payload: LossType): Promise<LossType> {
        try {
            return await this.lossTypeRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<LossType>): Promise<any> {
        try {
            return await this.lossTypeRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<LossType>): Promise<any> {
        try {
            return await this.lossTypeRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<LossType>): Promise<any> {
        try {
            return await this.lossTypeRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}