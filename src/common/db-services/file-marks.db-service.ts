import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository,FindOptionsWhere } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FileMarks } from "../entities/file-marker.entity";

@Injectable()
export class FileMarksDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(FileMarks)
    private readonly fileMarksRepository: Repository<FileMarks>;

    async save(payload: FileMarks): Promise<FileMarks> {
        try {
            return await this.fileMarksRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<FileMarks>): Promise<any> {
        try {
            return await this.fileMarksRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<FileMarks>): Promise<any> {
        try {
            return await this.fileMarksRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async delete(query: FindOptionsWhere<FileMarks>): Promise<any> {
        try {
            return await this.fileMarksRepository.delete(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<FileMarks>): Promise<any> {
        try {
            return await this.fileMarksRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}