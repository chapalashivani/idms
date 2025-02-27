import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { SocketSession } from "../entities/socket-session.entity";
import { FindManyOptions, FindOneOptions, FindOptionsWhere, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";

@Injectable()
export class SocketDbService {
    constructor(
        @InjectRepository(SocketSession)
        private readonly socketRepository: Repository<SocketSession>,
        private readonly i18n: I18nIdmsService
    ) { }

    async save( payload: SocketSession): Promise<SocketSession> {
        try {
            return await this.socketRepository.save(payload);
        } catch (err) {
            throw new CustomError({code: 1104, error: err?.message})
        }
    }

    async saveMultiple(payload: SocketSession[]): Promise<SocketSession[]> {
        try {
            return await this.socketRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async update(payload: SocketSession): Promise<SocketSession> {
        try {
            return await this.socketRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<SocketSession>): Promise<any> {
        try {
            return await this.socketRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<SocketSession>): Promise<any> {
        try {
            return await this.socketRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<SocketSession>): Promise<any> {
        try {
            return await this.socketRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async delete(query: FindOptionsWhere<SocketSession> | string): Promise<any> {
        try {
            return await this.socketRepository.delete(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

}