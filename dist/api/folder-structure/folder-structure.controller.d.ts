import { FolderStructureService } from "./folder-structure.service";
import { FolderStructureDTO, UpdateActiveOrInactiveDto } from "./dto/folder-structure.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
export declare class FolderStructureController {
    private readonly folderStructureService;
    constructor(folderStructureService: FolderStructureService);
    createFolderStructure(req: Request, res: Response, body: FolderStructureDTO): Promise<any>;
    getStructureInfo(req: Request, res: Response): Promise<import("../../common/entities/folder-structure.entity").FolderStructure>;
    updateStructureInfo(req: Request, res: Response, id: string, body: FolderStructureDTO): Promise<any>;
    listFolderStructures(req: Request, res: Response, param: SearchInputDto, body: any): Promise<any>;
    DeleteFolderStructure(req: Request, res: Response): Promise<import("../../common/entities/folder-structure.entity").FolderStructure>;
    activeInactive(body: UpdateActiveOrInactiveDto, req: Request, res: Response): Promise<import("../../common/entities/folder-structure.entity").FolderStructure>;
}
