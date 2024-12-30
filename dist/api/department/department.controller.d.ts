import { DepartmentService } from "./department.service";
import { DepartmentCreationDTO, DepartmentUpdateDTO } from "./dto/department.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
export declare class DepartmentController {
    private departmentService;
    constructor(departmentService: DepartmentService);
    createDepartment(req: Request, res: Response, body: DepartmentCreationDTO): Promise<any>;
    getDepartment(req: Request, res: Response, id: string): Promise<any>;
    editDepartment(req: Request, res: Response, id: string, body: DepartmentUpdateDTO): Promise<any>;
    listDepartments(req: Request, res: Response, param: SearchInputDto, body: any): Promise<any>;
}
