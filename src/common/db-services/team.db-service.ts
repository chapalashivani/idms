import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TeamTable } from "../entities/team.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";

@Injectable()
export class TeamDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(TeamTable)
    private readonly teamRepository: Repository<TeamTable>;

    async save(payload: TeamTable): Promise<TeamTable> {
        try {
            return await this.teamRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async update(payload: TeamTable): Promise<TeamTable> {
        try {
            return await this.teamRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async delete(payload: any): Promise<any> {
        try {
            // console.log(payload)
            return await this.teamRepository.delete(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<TeamTable>): Promise<any> {
        try {
            return await this.teamRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<TeamTable>): Promise<any> {
        try {
            return await this.teamRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<TeamTable>): Promise<any> {
        try {
            return await this.teamRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}