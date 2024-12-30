import { FolderStructure } from "src/common/entities/folder-structure.entity";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { FolderStructureDbService } from "src/common/db-services/folder-structure.db-service";
export declare class FolderStructureService {
    private readonly folderStructureDbService;
    private readonly departmentDbService;
    private readonly i18n;
    constructor(folderStructureDbService: FolderStructureDbService, departmentDbService: DepartmentDbService, i18n: I18nIdmsService);
    createFolderStructure(req: any, res: any): Promise<any>;
    updateFolderStructure(req: any, res: any): Promise<any>;
    getFolderStructure(req: any, res: any): Promise<FolderStructure>;
    listFolderStructures(req: any, res: any): Promise<any>;
    deleteFolderStructure(req: any, res: any): Promise<FolderStructure>;
    activeInactive(req: any, res: any): Promise<FolderStructure>;
}
