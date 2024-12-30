import { FolderPropertiesDTO } from "src/api/folder-properties/dto/folder-properties.dto";
import { EntityType } from "src/common/entities/entity-settings.entity";
export declare class EntityCreationDTO {
    name: string;
    entity_type: EntityType;
    folder_properties: FolderPropertiesDTO[];
    structure: string;
}
export declare class EntityUpdateDTO {
    name: string;
    entity_type: EntityType;
    folder_properties: FolderPropertiesDTO[];
    structure: string;
}
