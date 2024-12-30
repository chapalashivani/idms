import { FindManyOptions } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Folder } from "../entities/folder.entity";
import { TreeRepository } from 'typeorm';
export declare class FolderDbService {
    private readonly i18n;
    private readonly FolderRepository;
    constructor(i18n: I18nIdmsService, FolderRepository: TreeRepository<Folder>);
    save(payload: Folder): Promise<Folder>;
    findOne(query: any): Promise<Folder>;
    find(query: FindManyOptions<Folder>): Promise<any>;
    findAndCount(query: FindManyOptions<Folder>): Promise<any>;
}
