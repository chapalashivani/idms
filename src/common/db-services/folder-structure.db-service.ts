import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FolderStructure } from "../entities/folder-structure.entity";
import { TreeRepository } from 'typeorm';
@Injectable()
export class FolderStructureDbService {
    update(arg0: { folderId: any; }, arg1: { folderPath: string; }) {
        throw new Error("Method not implemented.");
    }
    constructor(
        private readonly i18n: I18nIdmsService,
        @InjectRepository(FolderStructure)
        private readonly folderStructureRepository: TreeRepository<FolderStructure>
    ) { }
   

    async save(payload: FolderStructure): Promise<FolderStructure> {
        try {
            return await this.folderStructureRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: any): Promise<FolderStructure> {
        try {
            let folder = await this.folderStructureRepository.findOne(query);
            if(folder) {
                let treeData = await this.folderStructureRepository.findDescendantsTree(folder,{relations:query?.relations,depth:query?.depth});
                let sortedData = await this.sortTreeByCreatedAtASC([treeData])
                return sortedData[0];
            } else{
                return;
            }
            // if(folder) {
            //     return await this.folderStructureRepository.findDescendantsTree(folder,{relations:query?.relations,depth:query?.depth});
                
            // } else{
            //     return;
            // }
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async sortTreeByCreatedAtASC(folder: any[]): Promise<any[]> {
        if (!Array.isArray(folder)) return []; // Ensure folder is an array

        return await Promise.all(
            folder.map(async (node) => ({
                ...node,
                sub_folder: node.sub_folder?.length 
                    ? (await this.sortTreeByCreatedAtASC(node.sub_folder)) // Recursively sort subfolders
                        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // Sort oldest first
                    : [],
            }))
        );
    }

    async findAncestors(query: any): Promise<FolderStructure> {
        try {
            let folder = await this.folderStructureRepository.findOne(query);
            // if(folder) {
                return await this.folderStructureRepository.findAncestorsTree(folder,{relations:query?.relations});
            // } else{
            //     return;
            // }
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async find(query: FindManyOptions<FolderStructure>): Promise<any> {
        try {
            return await this.folderStructureRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<FolderStructure>): Promise<any> {
        try {
            return await this.folderStructureRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}