import { FindManyOptions, FindOneOptions } from "typeorm";
import { Department } from "../entities/department.entity";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
export declare class DepartmentDbService {
    private readonly i18n;
    constructor(i18n: I18nIdmsService);
    private readonly departmentRepository;
    save(payload: Department): Promise<Department>;
    findOne(query: FindOneOptions<Department>): Promise<any>;
    find(query: FindManyOptions<Department>): Promise<any>;
    findAndCount(query: FindManyOptions<Department>): Promise<any>;
}
