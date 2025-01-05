import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Folder } from "../entities/folder.entity";
import { TreeRepository } from 'typeorm';
@Injectable()
export class FolderDbService {
    constructor(
        private readonly i18n: I18nIdmsService,
        @InjectRepository(Folder)
        private readonly FolderRepository: TreeRepository<Folder>
    ) { }
   

    async save(payload: Folder): Promise<Folder> {
        try {
            return await this.FolderRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async saveMultiple(payload: Folder[]): Promise<Folder[]> {
        try {
            return await this.FolderRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: any): Promise<Folder> {
        try {
            let folder = await this.FolderRepository.findOne(query);
            if(folder) {
                return await this.FolderRepository.findDescendantsTree(folder,{relations:query?.relations,depth:query?.depth});
            } else{
                return;
            }
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<Folder>): Promise<any> {
        try {
            return await this.FolderRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<Folder>): Promise<any> {
        try {
            return await this.FolderRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}