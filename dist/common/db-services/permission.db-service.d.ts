import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Permission } from "../entities/permission.entity";
export declare class PermissionDbService {
    private readonly permissionRepository;
    private readonly i18n;
    constructor(permissionRepository: Repository<Permission>, i18n: I18nIdmsService);
    save(payload: Permission): Promise<Permission>;
    update(payload: Permission): Promise<Permission>;
    findOne(query: FindOneOptions<Permission>): Promise<any>;
    find(query: FindManyOptions<Permission>): Promise<any>;
    findAndCount(query: FindManyOptions<Permission>): Promise<any>;
}
