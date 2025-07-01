import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TeamTable } from "../entities/team.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { TeamMemberTable } from "../entities/team-members.entity";

@Injectable()
export class TeamMemberDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(TeamMemberTable)
    private readonly teamMemberRepository: Repository<TeamMemberTable>;

    async save(payload: TeamMemberTable): Promise<TeamMemberTable> {
        try {
            return await this.teamMemberRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: TeamMemberTable[]): Promise<TeamMemberTable[]> {
        try {
            return await this.teamMemberRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async update(payload: TeamMemberTable): Promise<TeamMemberTable> {
        try {
            return await this.teamMemberRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async delete(payload: any): Promise<any> {
        try {
            // console.log(payload)
            return await this.teamMemberRepository.delete(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<TeamMemberTable>): Promise<any> {
        try {
            return await this.teamMemberRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<TeamMemberTable>): Promise<any> {
        try {
            return await this.teamMemberRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<TeamMemberTable>): Promise<any> {
        try {
            return await this.teamMemberRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}