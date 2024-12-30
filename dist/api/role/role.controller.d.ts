import { RoleService } from "./role.service";
import { RoleCreateDTO, RoleEditDTO } from "./dto/role.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
export declare class RoleController {
    private readonly roleService;
    constructor(roleService: RoleService);
    createRole(req: Request, res: Response, body: RoleCreateDTO): Promise<any>;
    getRole(req: Request, res: Response, id: string): Promise<any>;
    editRole(req: Request, res: Response, id: string, body: RoleEditDTO): Promise<any>;
    listRoles(req: Request, res: Response, param: SearchInputDto, body: any): Promise<any>;
}
