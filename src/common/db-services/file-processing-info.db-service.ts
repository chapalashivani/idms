import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FileProcessingInfo } from "../entities/file-processing-info.entity";

@Injectable()
export class FileProcessingInfoDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(FileProcessingInfo)
    private readonly fileProcessingInfoRepository: Repository<FileProcessingInfo>;

    async save(payload: FileProcessingInfo): Promise<FileProcessingInfo> {
        try {
            return await this.fileProcessingInfoRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<FileProcessingInfo>): Promise<any> {
        try {
            return await this.fileProcessingInfoRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async findAndCount(query: FindManyOptions<FileProcessingInfo>): Promise<any> {
        try {
            return await this.fileProcessingInfoRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}