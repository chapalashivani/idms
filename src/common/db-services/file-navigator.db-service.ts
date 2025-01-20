import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository,FindOptionsWhere } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FileNavigatorOptions } from "../entities/file-navigator-options.entity";

@Injectable()
export class FileNavigatorOptionsDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(FileNavigatorOptions)
    private readonly fileNavigatorOptionsRepository: Repository<FileNavigatorOptions>;

    // @InjectRepository(FileMarks)
    // private readonly fileMarksRepository: Repository<FileMarks>;

    async save(payload: FileNavigatorOptions): Promise<FileNavigatorOptions> {
        try {
            return await this.fileNavigatorOptionsRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<FileNavigatorOptions>): Promise<any> {
        try {
            return await this.fileNavigatorOptionsRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<FileNavigatorOptions>): Promise<any> {
        try {
            return await this.fileNavigatorOptionsRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

   

    async findAndCount(query: FindManyOptions<FileNavigatorOptions>): Promise<any> {
        try {
            return await this.fileNavigatorOptionsRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}