import { FindManyOptions, FindOneOptions } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Role } from "../entities/role.entity";
export declare class RoleDbService {
    private readonly i18n;
    constructor(i18n: I18nIdmsService);
    private readonly roleRepository;
    save(payload: Role): Promise<Role>;
    update(payload: Role): Promise<Role>;
    findOne(query: FindOneOptions<Role>): Promise<any>;
    find(query: FindManyOptions<Role>): Promise<any>;
    findAndCount(query: FindManyOptions<Role>): Promise<any>;
}
