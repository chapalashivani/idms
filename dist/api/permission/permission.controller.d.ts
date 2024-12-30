import { PermissionService } from "./permission.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PermissionCreateDTO, PermissionEditDTO } from "./dto/permission.dto";
export declare class PermissionController {
    private readonly permissionsService;
    constructor(permissionsService: PermissionService);
    createPermission(req: Request, res: Response, body: PermissionCreateDTO): Promise<any>;
    getPermission(req: Request, res: Response, id: string): Promise<any>;
    editRole(req: Request, res: Response, id: string, body: PermissionEditDTO): Promise<any>;
    listPermissions(req: Request, res: Response, param: SearchInputDto, body: any): Promise<any>;
}
