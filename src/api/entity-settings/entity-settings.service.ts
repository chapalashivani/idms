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
import { SearchInputDto } from "src/utility/search.input.dto";
import { PaginationDto } from "src/utility/pagination.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/pagination.response";
import { EntityResponseDto } from "./types/entityResponse.type";



  Injectable()
  export class EntitySettingsService{
   
    constructor(
        @InjectRepository(EntitySettingsTable)
        private readonly EntitySettingsInfoRepository: Repository<EntitySettingsTable>,
        private readonly i18n: I18nIdmsService,
        )
    {}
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
     const entity = await this.EntitySettingsInfoRepository.save(newEntity);
          return {
            message: this.i18n.getMessage("res.entityCreatedSuccessfully", "en"),
            entity,
            statusCode: HttpStatus.OK,
          };
        } catch (error) {
          throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
        }
      }
     
      async listEntities(
        paginationDto: PaginationDto,
        searchInputDto: SearchInputDto
      ) {
        try{
        const pagination = paginationDto.paginationMapper();
        const { skip, take } = pagination;
        const filter_input = searchInputDto?.filter;
        const filter = FilterMapper(filter_input, searchInputDto);
        const queryOptions = {
          where: filter,
          skip,
          take,
          order: paginationDto.orderMapper(),
          withDeleted: false,
        };
    
        const [data, total] =
          await this.EntitySettingsInfoRepository.findAndCount(queryOptions);
    
        const transformedData = plainToInstance(EntityResponseDto, data, {
          excludeExtraneousValues: true,
        });
        const send_data = { data: transformedData, total, pagination };
        return{
          message: this.i18n.getMessage("res.entitiesFetchedSuccessfully", "en"),
          data: PaginationResponse(send_data),
          statusCode: HttpStatus.OK,
        }
      }
      catch(error){
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST); 
      }
      }

    async entityBYId(id:number){
        try{
          const entity= await this.EntitySettingsInfoRepository.findOne({where:{id},relations: ['infoFields']})
          if(!entity){
            throw new NotFoundException(`No data with ${id} exists`);
          }
          return{
          message: this.i18n.getMessage("res.entityFetchedSuccessfully", "en"),
          data: entity,
          statusCode: HttpStatus.OK,
            
          }
        }
        catch(error){
          throw new HttpException(error.message, HttpStatus.BAD_REQUEST); 
        }
      }

  }