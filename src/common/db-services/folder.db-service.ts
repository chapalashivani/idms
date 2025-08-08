import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectConnection, InjectRepository } from "@nestjs/typeorm";
import { Connection, DataSource, FindManyOptions, FindOneOptions, In, Repository } from "typeorm";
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
        @InjectConnection() private readonly connection: Connection,
        private readonly dataSource: DataSource,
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

    async findOne(query: any): Promise<any> {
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

    async findAndCount(query: FindManyOptions<Folder>): Promise<any> {
        try {
            let totalData = await this.FolderRepository.findAndCount(query);
            let sortData = await this.sortTreeByCreatedAtASC(totalData[0]);
            return [sortData,totalData[1]]
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCountWithoutTemp(filters: any, limit: number, offset: number): Promise<any> {
        try {
            // Build dynamic WHERE clauses and params
            const whereClauses: string[] = [];
            const params: any[] = [];

            // always apply these base filters (same intent as your old FilterMapper defaults)
            whereClauses.push(`f.is_active = TRUE`);
            whereClauses.push(`f.is_deleted = FALSE`);
            whereClauses.push(`f.is_root = TRUE`);

            // join folder_type as ft and ensure folder_type.name is not 'Temp' (case-insensitive)
            // allow NULL folder_type too (so folders without type are allowed)
            whereClauses.push(`(ft.name IS NULL OR LOWER(ft.name) != 'temp')`);

            // exclude specific ids if provided (parent + linked)
            if (filters.exclude_ids && Array.isArray(filters.exclude_ids) && filters.exclude_ids.length > 0) {
            const placeholders = filters.exclude_ids.map(() => '?').join(',');
            whereClauses.push(`f.id NOT IN (${placeholders})`);
            params.push(...filters.exclude_ids);
            }

            if (filters.folder_type) {
            whereClauses.push(`f.folderTypeId = ?`);
            params.push(filters.folder_type);
            }

            if (filters.file_number) {
            // exact match like original
            whereClauses.push(`f.file_number = ?`);
            params.push(filters.file_number);
            }

            if (filters.department) {
            whereClauses.push(`f.departmentId = ?`);
            params.push(filters.department);
            }

            if (filters.folder_name) {
            whereClauses.push(`f.folder_name LIKE ?`);
            params.push(`%${filters.folder_name}%`);
            }

            if (filters.created_at_gte) {
            whereClauses.push(`f.created_at >= ?`);
            params.push(filters.created_at_gte);
            }
            if (filters.created_at_lt) {
            whereClauses.push(`f.created_at < ?`);
            params.push(filters.created_at_lt);
            }

            // Assemble WHERE
            const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';

            // Count query
            const countQuery = `
            SELECT COUNT(*) AS total
            FROM tbl_folder f
            LEFT JOIN tbl_folder_type ft ON f.folderTypeId = ft.id
            LEFT JOIN tbl_department d ON f.departmentId = d.id
            ${whereSql}
            `;
            const countParams = [...params]; // copy
            const totalResult: any[] = await this.dataSource.query(countQuery, countParams);
            const total = Number(totalResult?.[0]?.total || 0);

            // Main paginated query - select basic folder fields + folder_type, department name (if you need more fields add them)
            const mainQuery = `
                SELECT 
                    f.*,
                    JSON_OBJECT(
                    'id', ft.id,
                    'name', ft.name,
                    'is_active', ft.is_active,
                    'is_deleted', ft.is_deleted,
                    'created_at', ft.created_at,
                    'updated_at', ft.updated_at
                    ) AS folder_type,
                    JSON_OBJECT(
                    'id', d.id,
                    'department_name', d.department_name,
                    'is_active', d.is_active,
                    'is_deleted', d.is_deleted,
                    'created_at', d.created_at,
                    'updated_at', d.updated_at
                    ) AS department
                FROM tbl_folder f
                LEFT JOIN tbl_folder_type ft ON f.folderTypeId = ft.id
                LEFT JOIN tbl_department d ON f.departmentId = d.id
                ${whereSql}
                ORDER BY f.created_at DESC
                LIMIT ? OFFSET ?
            `;

            const mainParams = [...params, limit, offset];
            const rows: any[] = await this.dataSource.query(mainQuery, mainParams);

            return [rows, total];
        } catch (err) {
            // keep your existing error pattern
            throw new CustomError({ code: 11004, error: err?.message });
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