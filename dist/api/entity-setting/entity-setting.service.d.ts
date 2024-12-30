import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { EntityCreationDTO, EntityUpdateDTO } from "./dto/entity-setting.dto";
import { EntitySettingsTableDbService } from "src/common/db-services/entity-settings.db-service";
import { FolderPropertiesTableDbService } from "src/common/db-services/folder-properties.db-service";
export declare class EntitySettingService {
    private readonly folderPropertiesTableDbService;
    private readonly entitySettingsTableDbService;
    private eventEmitter;
    private readonly i18n;
    constructor(folderPropertiesTableDbService: FolderPropertiesTableDbService, entitySettingsTableDbService: EntitySettingsTableDbService, eventEmitter: EventEmitter2, i18n: I18nIdmsService);
    createEntitySetting(req: any, res: any, body: EntityCreationDTO): Promise<any>;
    updateEntitySetting(req: any, res: any, body: EntityUpdateDTO): Promise<any>;
    getEntitySetting(req: any, res: any): Promise<any>;
    listEntitySettings(req: any, res: any, param: SearchInputDto, body: any): Promise<any>;
}
