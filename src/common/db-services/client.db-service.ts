import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { Department } from "../entities/department.entity";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Client } from "../entities/client.entity";

@Injectable()
export class ClientDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>;

    async save(payload: Client): Promise<Client> {
        try {
            return await this.clientRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<Client>): Promise<any> {
        try {
            return await this.clientRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<Client>): Promise<any> {
        try {
            return await this.clientRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<Client>): Promise<any> {
        try {
            return await this.clientRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}