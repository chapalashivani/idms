import { Type } from "class-transformer";
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { FolderPropertiesDTO } from "src/api/folder-properties/dto/folder-properties.dto";
import { EntityType } from "src/common/entities/entity-settings.entity";

export class EntityCreationDTO {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEnum(EntityType)
  entity_type: EntityType;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FolderPropertiesDTO)
  folder_properties: FolderPropertiesDTO[]

  @IsNotEmpty()
  @IsString()
  structure: string;

  @IsNotEmpty()
  @IsString()
  structure_path: string;

  // @IsNotEmpty()
  @IsString()
  description: string;

  @IsString()
  @IsOptional()
  division: string;

  @IsString()
  @IsOptional()
  document_title: string;

}

export class EntityPermissionsUpdateDTO {
  @IsArray()
  @ArrayNotEmpty({ message: 'No permission have added' })
  @IsString({ each: true })
  permissions: string[];

  @IsNotEmpty()
  @IsString()
  entity_id: string;
}
export class EntityUpdateDTO {

  @IsString()
  @IsOptional()
  name: string;

  @IsString()
  @IsEnum(EntityType)
  entity_type: EntityType[];

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FolderPropertiesDTO)
  folder_properties: FolderPropertiesDTO[]

  @IsOptional()
  @IsString()
  structure: string;

  @IsOptional()
  @IsString()
  structure_path: string;

  @IsOptional()
  @IsString()
  division: string;

  @IsOptional()
  @IsString()
  document_title: string;

}


export class EntityByDepartment {

  // @IsNotEmpty()
  // department: string;

  @IsNotEmpty()
  structure: string;

  // @IsNotEmpty()
  // division: string;
}