import { DepartmentDbService } from 'src/common/db-services/department.db-service';
import { FolderDbService } from 'src/common/db-services/folder.db-service';
import { I18nIdmsService } from '../i18n/i18nIdms.service';
import { FolderStructureDbService } from 'src/common/db-services/folder-structure.db-service';
import { ConfigService } from '@nestjs/config';
export declare class FolderService {
    private readonly configService;
    private readonly folderDbService;
    private readonly folderStructureDbService;
    private readonly departmentDbService;
    private readonly i18n;
    private readonly basePath;
    constructor(configService: ConfigService, folderDbService: FolderDbService, folderStructureDbService: FolderStructureDbService, departmentDbService: DepartmentDbService, i18n: I18nIdmsService);
    createFolderStructure(req: any, res: any): Promise<any>;
}
