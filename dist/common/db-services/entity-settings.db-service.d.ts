import { FindManyOptions, FindOneOptions } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { EntitySettingsTable } from "../entities/entity-settings.entity";
export declare class EntitySettingsTableDbService {
    private readonly i18n;
    constructor(i18n: I18nIdmsService);
    private readonly entityStructureRepository;
    save(payload: EntitySettingsTable): Promise<EntitySettingsTable>;
    findOne(query: FindOneOptions<EntitySettingsTable>): Promise<any>;
    find(query: FindManyOptions<EntitySettingsTable>): Promise<any>;
    findAndCount(query: FindManyOptions<EntitySettingsTable>): Promise<any>;
}
