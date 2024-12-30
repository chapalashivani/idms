import { FindManyOptions, FindOneOptions } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FolderPropertiesTable } from "../entities/folder-properties.entity";
export declare class FolderPropertiesTableDbService {
    private readonly i18n;
    constructor(i18n: I18nIdmsService);
    private readonly folderPropertiesRepository;
    save(payload: FolderPropertiesTable): Promise<FolderPropertiesTable>;
    saveMultiple(payload: FolderPropertiesTable[]): Promise<FolderPropertiesTable[]>;
    findOne(query: FindOneOptions<FolderPropertiesTable>): Promise<any>;
    find(query: FindManyOptions<FolderPropertiesTable>): Promise<any>;
    findAndCount(query: FindManyOptions<FolderPropertiesTable>): Promise<any>;
}
