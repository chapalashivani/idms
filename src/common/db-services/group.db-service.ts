import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Groups } from "../entities/group.entity";

@Injectable()
export class GroupDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Groups)
    private readonly groupRepository: Repository<Groups>;

    async save(payload: Groups): Promise<Groups> {
        try {
            return await this.groupRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async update(payload: Groups): Promise<Groups> {
        try {
            return await this.groupRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<Groups>): Promise<any> {
        try {
            return await this.groupRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<Groups>): Promise<any> {
        try {
            return await this.groupRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<Groups>): Promise<any> {
        try {
            return await this.groupRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}