import {
    HttpException,
    HttpStatus,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
  import { InjectRepository } from "@nestjs/typeorm";
  import { Repository } from "typeorm";
  import { I18nIdmsService } from "../i18n/i18nIdms.service";
  import { plainToInstance } from "class-transformer";
import { EntitySettingsTable } from "./entity/entity-settings.entity";
import { CreateEntityDto } from "./dto/entity-settings.dto";
import { EntityType } from './entity/entity-settings.entity';

  Injectable()
  export class EntitySettingsService{
    constructor(
        @InjectRepository(EntitySettingsTable)
        private readonly EntitySettingsInfoRepository: Repository<EntitySettingsTable>,
        )
    {}

    // async CreateEntity(createEntityDto: CreateEntityDto) {
    //     try {
    //       const { document_name, folder_name, location, entity_type } = createEntityDto;
      
    //       if (!Object.values(EntityType).includes(entity_type)) {
    //         throw new HttpException(
    //           `Invalid entity_type. Allowed values are: ${Object.values(EntityType).join(', ')}`,
    //           HttpStatus.BAD_REQUEST,
    //         );
    //       }
      
    //       // Build the entity conditionally
    //       const newEntity = this.EntitySettingsInfoRepository.create({
    //         entity_type,
    //         location: JSON.stringify(location), // Convert location to string if required
    //         ...(entity_type === EntityType.DOCUMENT && { document_name }),
    //         ...(entity_type === EntityType.FOLDER && { folder_name }),
    //       });
      
    //       return this.EntitySettingsInfoRepository.save(newEntity);
    //     } catch (error) {
    //       throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    //     }
    //   }

    async CreateEntity(createEntityDto: CreateEntityDto) {
        try {
          const { document_name, folder_name, location, entity_type, infoFields } = createEntityDto;
      
          if (!Object.values(EntityType).includes(entity_type)) {
            throw new HttpException(
              `Invalid entity_type. Allowed values are: ${Object.values(EntityType).join(', ')}`,
              HttpStatus.BAD_REQUEST,
            );
          }
      
          // Create the main entity
          const newEntity = this.EntitySettingsInfoRepository.create({
            entity_type,
            location: JSON.stringify(location),
            ...(entity_type === EntityType.DOCUMENT && { document_name }),
            ...(entity_type === EntityType.FOLDER && { folder_name }),
            infoFields: infoFields.map((field) => ({
              field_name: field.field_name,
              field_type: field.field_type,
              placeholder: field.placeholder,
              is_mandatory: field.is_mandatory,
            })),
          });
      
          // Save the entity along with the associated infoFields
          return await this.EntitySettingsInfoRepository.save(newEntity);
        } catch (error) {
          throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
        }
      }
      

  }