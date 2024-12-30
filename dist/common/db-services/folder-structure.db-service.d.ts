import { FindManyOptions } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FolderStructure } from "../entities/folder-structure.entity";
import { TreeRepository } from 'typeorm';
export declare class FolderStructureDbService {
    private readonly i18n;
    private readonly folderStructureRepository;
    constructor(i18n: I18nIdmsService, folderStructureRepository: TreeRepository<FolderStructure>);
    save(payload: FolderStructure): Promise<FolderStructure>;
    findOne(query: any): Promise<FolderStructure>;
    find(query: FindManyOptions<FolderStructure>): Promise<any>;
    findAndCount(query: FindManyOptions<FolderStructure>): Promise<any>;
}
