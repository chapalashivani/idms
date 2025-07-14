import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectConnection, InjectRepository } from "@nestjs/typeorm";
import { Connection, FindManyOptions, FindOneOptions, In, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Folder } from "../entities/folder.entity";
import { TreeRepository } from 'typeorm';
import { EntityType } from "../entities/entity-settings.entity";
import { error } from "console";
@Injectable()
export class FolderDbService {
    constructor(
        private readonly i18n: I18nIdmsService,
        @InjectRepository(Folder)
        private readonly FolderRepository: TreeRepository<Folder>,
        @InjectConnection() private readonly connection: Connection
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
                let treeData = await this.FolderRepository.findDescendantsTree(folder,{relations:query?.relations,depth:query?.depth});
                let sortedData = await this.sortTreeByCreatedAtASC([treeData])
                return sortedData[0];
            } else{
                return;
            }
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOneSortDesc(query: any): Promise<Folder> {
        try {
            let folder = await this.FolderRepository.findOne(query);
            if(folder) {
                let treeData = await this.FolderRepository.findDescendantsTree(folder,{relations:query?.relations,depth:query?.depth});
                let sortedData = await this.sortTreeByCreatedAtDESC([treeData])
                return sortedData[0];
            } else{
                return;
            }
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findDescendantsTree(folder: any): Promise<Folder> {
        try {
            return await this.FolderRepository.findDescendantsTree(folder)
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

    async findByIds(ids: string[]): Promise<Folder[]> {
        try {
        return await this.FolderRepository.find({
            where: {
            id: In(ids),
            },
        });
        } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
        }
    }

    async findAndCount(query: FindManyOptions<Folder>): Promise<any> {
        try {
            let totalData = await this.FolderRepository.findAndCount(query);
            let sortData = await this.sortTreeByCreatedAtASC(totalData[0]);
            return [sortData,totalData[1]]
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async sortTreeByCreatedAtDESC(folder: any[]): Promise<any[]> {
        if (!Array.isArray(folder)) return []; // Ensure folder is an array

        return await Promise.all(
            folder.map(async (node) => ({
                ...node,
                sub_folder: node.sub_folder?.length 
                    ? (await this.sortTreeByCreatedAtDESC(node.sub_folder)) // Recursively sort subfolders
                        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()) // Sort oldest first
                    : [],
            }))
        );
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

    async sortTreeByUpdatedAtASC(folder: any[]): Promise<any[]> {
        if (!Array.isArray(folder)) return [];

        return await Promise.all(
            folder.map(async (node) => ({
                ...node,
                sub_folder: node.sub_folder?.length
                    ? (await this.sortTreeByCreatedAtASC(node.sub_folder))
                        .sort((a, b) => new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime())
                    : [],
            }))
        );
    }

    async findAndCountTree(query: FindManyOptions<Folder>,filter?:boolean): Promise<any> {
        try {
           
            if(!filter) {
                let [data, count] = await this.FolderRepository.findAndCount(query);
                let data1 = await Promise.all(
                    data.map(async (i) => {
                        const ancestors = await this.FolderRepository.findAncestors(i);
                        return ancestors.find((ancestor) => ancestor.is_root);
                    })
                );
                const uniqueData = Array.from(new Map(data1.map(item => [item.id, item])).values());
                const removedCount = data.length - uniqueData.length;
                return [uniqueData, count-removedCount];
            } else {
                return await this.FolderRepository.findAndCount(query);
            }
        } catch (err) {
            throw new CustomError({ code: 11004, error: err?.message })
        }
    }

    async listSubClaimantName(body): Promise<any> {
        try {
            let query = `SELECT tf.sub_claimant_name 
                FROM tbl_folder tf 
                WHERE tf.sub_claimant_name IS NOT NULL
                AND tf.file_number=${body?.claimant_number}`
            const queryParams: any[] = [];
            if (body?.search) {
                query += ` AND tf.sub_claimant_name LIKE ?`;
                queryParams.push(`%${body.search}%`);
            }
            query += ` GROUP BY tf.sub_claimant_name
                ORDER BY tf.sub_claimant_name`

            return await this.connection.query(query, queryParams);

        } catch (err) {
            throw new CustomError({ code: 11004, error: err?.message })
        }
    }

    async serviceProviderList(body): Promise<any> {
        try {
            let query = `SELECT tf.service_provider 
                FROM tbl_folder tf 
                WHERE tf.service_provider IS NOT NULL
                AND tf.file_number=${body?.claimant_number}`
            const queryParams: any[] = [];
            if (body?.search) {
                query += ` AND tf.service_provider LIKE ?`;
                queryParams.push(`%${body.search}%`);
            }
            query += ` GROUP BY tf.service_provider
                ORDER BY tf.service_provider`

            return await this.connection.query(query, queryParams);

        } catch (err) {
            throw new CustomError({ code: 11004, error: err?.message })
        }
    }

    async findAncestors(query: any): Promise<Folder> {
        try {
            let folder = await this.FolderRepository.findOne(query);
            return await this.FolderRepository.findAncestorsTree(folder,{relations:query?.relations});
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async update(condition: any, updateData: Partial<Folder>): Promise<any> {
        try {
          return await this.FolderRepository.update(condition, updateData);
        } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
        }
      }

    async delete(payload: any): Promise<any> {
        try {
            return await this.FolderRepository.delete(payload)
        } catch (err) {
            throw new CustomError({ code: 11004, error: err?.message })
        }
    }
 
}