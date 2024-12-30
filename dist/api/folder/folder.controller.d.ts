import { FolderService } from './folder.service';
import { FolderDTO } from './dto/folder.dto';
export declare class FolderController {
    private readonly folderService;
    constructor(folderService: FolderService);
    createFolder(req: Request, res: Response, body: FolderDTO): Promise<any>;
}
