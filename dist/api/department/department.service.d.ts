import { DepartmentCreationDTO } from "./dto/department.dto";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
export declare class DepartmentService {
    private readonly departmentDbService;
    private eventEmitter;
    private readonly i18n;
    constructor(departmentDbService: DepartmentDbService, eventEmitter: EventEmitter2, i18n: I18nIdmsService);
    createDepartment(req: any, res: any, body: DepartmentCreationDTO): Promise<any>;
    updateDepartment(req: any, res: any, body: DepartmentCreationDTO): Promise<any>;
    getDepartment(req: any, res: any): Promise<any>;
    listDepartments(req: any, res: any, param: SearchInputDto, body: any): Promise<any>;
}
