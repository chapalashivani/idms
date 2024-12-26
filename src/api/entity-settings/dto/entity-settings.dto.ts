import { IsNotEmpty, IsString, ValidateIf, IsEnum, IsArray, ValidateNested, IsNumber } from 'class-validator';
import { EntityType,FieldType } from 'src/common/entities/entity-settings.entity';
import { Type } from 'class-transformer';
import { Optional } from '@nestjs/common';


export class CreateEntityDto {
  @IsNotEmpty({ message: 'Entity type cannot be empty' })
  @IsEnum(EntityType, { message: 'Entity type must be either document or folder' })
  entity_type: EntityType;

  // Conditional Validation: document_name is required when entity_type is DOCUMENT
  @ValidateIf((o) => o.entity_type === EntityType.DOCUMENT)
  @IsNotEmpty({ message: 'Document name cannot be empty' })
  @IsString({ message: 'Document name must be a valid string' })
  document_name: string;

  // Conditional Validation: folder_name is required when entity_type is FOLDER
  @ValidateIf((o) => o.entity_type === EntityType.FOLDER)
  @IsNotEmpty({ message: 'Folder name cannot be empty' })
  @IsString({ message: 'Folder name must be a valid string' })
  folder_name: string;

  @IsNotEmpty({ message: 'Location cannot be empty' })
  location: object;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InfoFieldDto)
  infoFields: InfoFieldDto[];
}

export class InfoFieldDto {
    @IsNotEmpty({ message: 'Field name cannot be empty' })
    @IsString({ message: 'Field name must be a valid string' })
    field_name: string;
  
    @IsEnum(FieldType, { message: 'Invalid field type' })
    field_type: FieldType;
  
    @IsString({ message: 'Placeholder must be a valid string' })
    placeholder: string;
  
    @IsNotEmpty()
    is_mandatory: boolean;
  }

  export class updateCreateEntityDto {

    @IsNotEmpty({ message: 'Entity type cannot be empty' })
    @IsEnum(EntityType, { message: 'Entity type must be either document or folder' })
    entity_type: EntityType;
  
    // Conditional Validation: document_name is required when entity_type is DOCUMENT
    @ValidateIf((o) => o.entity_type === EntityType.DOCUMENT)
    @IsNotEmpty({ message: 'Document name cannot be empty' })
    @IsString({ message: 'Document name must be a valid string' })
    document_name: string;
  
    // Conditional Validation: folder_name is required when entity_type is FOLDER
    @ValidateIf((o) => o.entity_type === EntityType.FOLDER)
    @IsNotEmpty({ message: 'Folder name cannot be empty' })
    @IsString({ message: 'Folder name must be a valid string' })
    folder_name: string;
  
    @IsNotEmpty({ message: 'Location cannot be empty' })
    location: object;
  
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => updateInfoFieldDto)
    infoFields: updateInfoFieldDto[];
  }

  export class updateInfoFieldDto {
    @Optional()
    @IsNumber()
    id:number;

    @IsNotEmpty({ message: 'Field name cannot be empty' })
    @IsString({ message: 'Field name must be a valid string' })
    field_name: string;
  
    @IsEnum(FieldType, { message: 'Invalid field type' })
    field_type: FieldType;
  
    @IsString({ message: 'Placeholder must be a valid string' })
    placeholder: string;
  
    @IsNotEmpty()
    is_mandatory: boolean;
  }

  
