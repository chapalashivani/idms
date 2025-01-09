import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TreeRepository } from 'typeorm';
import { FolderType } from "../entities/folder-type.entity";
@Injectable()
export class FolderTypeDbService {
    constructor(
        private readonly i18n: I18nIdmsService,
        @InjectRepository(FolderType)
        private readonly FolderTypeRepository: TreeRepository<FolderType>
    ) { }
   

    async save(payload: FolderType): Promise<FolderType> {
        try {
            return await this.FolderTypeRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: FolderType[]): Promise<FolderType[]> {
        try {
            return await this.FolderTypeRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: any): Promise<FolderType> {
        try {
            let folder = await this.FolderTypeRepository.findOne(query);
            if(folder) {
                return await this.FolderTypeRepository.findDescendantsTree(folder,{relations:query?.relations,depth:query?.depth});
            } else{
                return;
            }
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<FolderType>): Promise<any> {
        try {
            return await this.FolderTypeRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAll(): Promise<any> {
        try {
            return await this.FolderTypeRepository.find()
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<FolderType>): Promise<any> {
        try {
            return await this.FolderTypeRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}