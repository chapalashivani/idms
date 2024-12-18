import {
  BadRequestException,
    HttpException,
    HttpStatus,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
  import { InjectRepository } from "@nestjs/typeorm";
  import { Repository } from "typeorm";
  import { I18nIdmsService } from "../i18n/i18nIdms.service";
  import { plainToInstance } from "class-transformer";
import { EntitySettingsTable, InfoFields } from "./entity/entity-settings.entity";
import { CreateEntityDto} from "./dto/entity-settings.dto";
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

      // async updateEntity(id: number, updateEntityDto: CreateEntityDto) {
      //   try {
      //     // 1. Fetch the existing entity
      //     const existingEntity = await this.EntitySettingsInfoRepository.findOne({
      //       where: { id },
      //       relations: ["infoFields"],
      //     });
      
      //     if (!existingEntity) {
      //       throw new NotFoundException(`Entity with ID ${id} not found`);
      //     }
      
      //     // 2. Update main entity fields
      //     const { document_name, folder_name, location, infoFields } = updateEntityDto;
      
      //     if (document_name) existingEntity.document_name = document_name;
      //     if (folder_name) existingEntity.folder_name = folder_name;
      
      //     // Handle location field properly
      //     // if (location !== undefined && location !== null) {
      //     //   existingEntity.location = JSON.stringify(location);
      //     // } else if (!existingEntity.location) {
      //     //   throw new BadRequestException("Field 'location' is required and cannot be empty.");
      //     // }
      
      //     // 3. Update infoFields
      //     if (infoFields && Array.isArray(infoFields)) {
      //       const updatedFields = [];
      
      //       for (const field of infoFields) {
      //         // Check for an existing field by field_name
      //         const existingField = existingEntity.infoFields.find(
      //           (f) => f.field_name === field.field_name
      //         );
      
      //         if (existingField) {
      //           existingField.field_type = field.field_type;
      //           existingField.placeholder = field.placeholder;
      //           existingField.is_mandatory = field.is_mandatory;
      //           updatedFields.push(existingField);
      //         } else {
      //           const newData = this.EntitySettingsInfoRepository.manager.create(InfoFields, {
      //             field_name: field.field_name,
      //             field_type: field.field_type,
      //             placeholder: field.placeholder,
      //             is_mandatory: field.is_mandatory,
      //           });
      //           const savedData = await this.EntitySettingsInfoRepository.save(newData);
      //           updatedFields.push(savedData);
      //         }
      //       }
      
      //       // Assign updated fields
      //       existingEntity.infoFields = updatedFields;
      //     }
      
      //     // 4. Save the updated entity
      //     const updatedEntity = await this.EntitySettingsInfoRepository.save(existingEntity);
      
      //     return {
      //       message: "Entity updated successfully",
      //       data: updatedEntity,
      //       statusCode: HttpStatus.OK,
      //     };
      //   } catch (error) {
      //     throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      //   }
      // }

      async updateEntity(id: number, updateEntityDto: CreateEntityDto) {
        try {
          // 1. Fetch the existing entity
          const existingEntity = await this.EntitySettingsInfoRepository.findOne({
            where: { id },
            relations: ["infoFields"],
          });
      
          if (!existingEntity) {
            throw new NotFoundException(`Entity with ID ${id} not found`);
          }
      
          // 2. Update main entity fields
          const { document_name, folder_name, location, infoFields } = updateEntityDto;
      
          // Enforce location to be required and non-empty, and ensure it's a valid object
          if (!location || typeof location !== 'object') {
            throw new BadRequestException("Field 'location' is required and must be a valid object.");
          }
      
          // Ensure location is a valid JSON string before assignment
          existingEntity.location = JSON.stringify(location);
      
          if (document_name) existingEntity.document_name = document_name;
          if (folder_name) existingEntity.folder_name = folder_name;
      
          console.log(existingEntity)
          // 3. Update infoFields
          if (infoFields && Array.isArray(infoFields)) {
            const updatedFields = [];
      
            for (const field of infoFields) {
              // Check for an existing field by field_name
              const existingField = existingEntity.infoFields.find(
                (f) => f.field_name === field.field_name
              );
      
              if (existingField) {
                existingField.field_type = field.field_type;
                existingField.placeholder = field.placeholder;
                existingField.is_mandatory = field.is_mandatory;
                updatedFields.push(existingField);
              } else {
                const newData = this.EntitySettingsInfoRepository.manager.create(InfoFields, {
                  field_name: field.field_name,
                  field_type: field.field_type,
                  placeholder: field.placeholder,
                  is_mandatory: field.is_mandatory,
                });
                const savedData = await this.EntitySettingsInfoRepository.save(newData);
                updatedFields.push(savedData);
              }
            }
      
            // Assign updated fields
            existingEntity.infoFields = updatedFields;
          }
      
          // 4. Save the updated entity
          const updatedEntity = await this.EntitySettingsInfoRepository.save(existingEntity);
      
          return {
            message: "Entity updated successfully",
            data: updatedEntity,
            statusCode: HttpStatus.OK,
          };
        } catch (error) {
          throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
        }
      }  
  }