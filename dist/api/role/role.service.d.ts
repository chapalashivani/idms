import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { RoleCreateDTO, RoleEditDTO } from "./dto/role.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PermissionDbService } from "src/common/db-services/permission.db-service";
export declare class RoleService {
    private readonly roleDbService;
    private readonly permissionDbService;
    private eventEmitter;
    private readonly i18n;
    constructor(roleDbService: RoleDbService, permissionDbService: PermissionDbService, eventEmitter: EventEmitter2, i18n: I18nIdmsService);
    createRole(req: any, res: any, body: RoleCreateDTO): Promise<any>;
    createPermission(req: any, res: any, body: RoleCreateDTO): Promise<any>;
    updateRole(req: any, res: any, body: RoleEditDTO): Promise<any>;
    getRole(req: any, res: any): Promise<any>;
    listRoles(req: any, res: any, param: SearchInputDto, body: any): Promise<any>;
}
