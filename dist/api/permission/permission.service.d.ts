import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PermissionDbService } from "src/common/db-services/permission.db-service";
import { PermissionCreateDTO, PermissionEditDTO } from "./dto/permission.dto";
export declare class PermissionService {
    private readonly permissionDbService;
    private eventEmitter;
    private readonly i18n;
    constructor(permissionDbService: PermissionDbService, eventEmitter: EventEmitter2, i18n: I18nIdmsService);
    createPermission(req: any, res: any, body: PermissionCreateDTO): Promise<any>;
    updatePermission(req: any, res: any, body: PermissionEditDTO): Promise<any>;
    getPermission(req: any, res: any): Promise<any>;
    listPermissions(req: any, res: any, param: SearchInputDto, body: any): Promise<any>;
}
