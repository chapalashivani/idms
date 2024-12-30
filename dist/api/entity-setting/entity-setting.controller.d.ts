import { SearchInputDto } from "src/utility/search/search.input.dto";
import { EntitySettingService } from "./entity-setting.service";
import { EntityCreationDTO, EntityUpdateDTO } from "./dto/entity-setting.dto";
export declare class EntitySettingController {
    private entitySettingService;
    constructor(entitySettingService: EntitySettingService);
    createEntitySetting(req: Request, res: Response, body: EntityCreationDTO): Promise<any>;
    getEntitySetting(req: Request, res: Response, id: string): Promise<any>;
    editEntitySetting(req: Request, res: Response, id: string, body: EntityUpdateDTO): Promise<any>;
    listEntitySetting(req: Request, res: Response, param: SearchInputDto, body: any): Promise<any>;
}
