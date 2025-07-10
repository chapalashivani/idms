import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { OutlookMail } from "../entities/outlook-mail-file-processing-info.entity";

@Injectable()
export class OutLookMailDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(OutlookMail)
    private readonly outlookMailDbService: Repository<OutlookMail>;

    async save(payload: OutlookMail): Promise<OutlookMail> {
        try {
            return await this.outlookMailDbService.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<OutlookMail>): Promise<any> {
        try {
            return await this.outlookMailDbService.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async findAndCount(query: FindManyOptions<OutlookMail>): Promise<any> {
        try {
            return await this.outlookMailDbService.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

      async find(query: FindManyOptions<OutlookMail>): Promise<any> {
            try {
                return await this.outlookMailDbService.find(query);
            } catch (err) {
                throw new CustomError({code:11004})
            }
        }
}