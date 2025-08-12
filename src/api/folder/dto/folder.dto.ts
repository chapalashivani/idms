import { Type } from "class-transformer";
import { ArrayNotEmpty, IsArray, IsBoolean, IsEnum, IsInt,MaxLength, IsNotEmpty, IsNotEmptyObject, IsObject, IsOptional, IsString, ValidateIf, ValidateNested, IsEmail, isNotEmpty } from "class-validator";
import { EntityType } from "src/common/entities/entity-settings.entity";


  export class CreateFolderDto {
    @IsString()
    @IsOptional()
    BBB_file_number: string;

    @IsString()
    @IsOptional()
    DFS_file_number: string;

    @IsString()
    @IsOptional()
    @MaxLength(100, { message: 'Complainant name must not exceed 100 characters' })
    complainant_name: string;


    @IsString()
    @IsOptional()
    file_number: string;

    @IsString()
    @IsOptional()
    sub_claim_number: string;
  
    @IsString()
    @IsOptional()
    @MaxLength(100, { message: 'Claimant name must not exceed 100 characters' })
    file_name: string;

    @IsOptional()
    value: object;

    @IsString()
    @IsNotEmpty()
    folder_type: string;
    

    @IsString()
    @IsOptional()
    file_type: string;

    @IsString()
    @IsOptional()
    division: string;
  
  }

  export class FindFieldDto {
    @IsString()
    @IsNotEmpty()
    file_type: string;

    @IsString()
    @IsNotEmpty()
    folder_type: string;
  }

  export class checkFileNumberExistDto {
    @IsString()
    @IsNotEmpty()
    folder_type: string;

    @IsString()
    @IsNotEmpty()
    file_number: string;
  }


  export class FileUploadDTO {


  
    @IsString()
    @IsOptional()
    file_name: string;

    @IsString()
    @IsOptional()
    sub_claim_number: string;


    @IsOptional()
    value: object;

    @IsString()
    @IsOptional()
    name: string;

    @IsString()
    @IsOptional()
    file_type: string;

    @IsString()
    @IsNotEmpty()
    folder_type: string;

    @IsString()
    @IsOptional()
    temp_id: string;

    @IsArray()
    @IsOptional()
    dup_files: string[];

    @IsString()
    @IsOptional()
    reason: string;

    @IsString()
    @IsOptional()
    division: string;

    @IsString()
    @IsOptional()
    file_number: string;

  }

  export class MoveFileDTO {

    @IsString()
    @IsOptional()
    file_number: string;

    @IsString()
    @IsOptional()
    file_name: string;


    @IsString()
    @IsOptional()
    sub_claim_number: string;


    @IsOptional()
    value: object;

    @IsString()
    @IsOptional()
    division: string;

    @IsString()
    @IsNotEmpty()
    folder_type: string;

    @IsString()
    @IsNotEmpty()
    file_type: string;

    @IsString()
    @IsNotEmpty()
    id: string; //Folder ID from folder table
  }

  export class DupFileUploadDTO {

    @IsString()
    @IsNotEmpty()
    dup_temp_id: string;

    @IsString()
    @IsNotEmpty()
    temp_id: string;

  }


  export class CreateManualFolderDto {
   
    @ValidateIf((o) => o.entity_type === EntityType.FOLDER)
    @IsNotEmpty()
    @IsString()
    folder_name: string;

    @IsNotEmpty()
    @IsEnum(EntityType)
    entity_type: EntityType;

    @IsNotEmpty()
    @IsString()
    parent_id: string;

    @ValidateIf((o) => o.entity_type === EntityType.FOLDER)
    @IsNotEmpty()
    @IsString()
    structure: string;

    @ValidateIf((o) => o.entity_type === EntityType.DOCUMENT)
    @IsNotEmpty()
    @IsString()
    entity_setting: string;
}
  
  export class FolderRenameDto{
    @IsString()
    @IsNotEmpty()
    folder_name: string;
  }

  export class UpdateFolderPropertiesDTO {
    @IsNotEmpty()
    folder_properties:JSON;
  }

  export class MoveDto{
    @IsArray()
    @ArrayNotEmpty({ message: 'No Folder have added' })
    folders: string[];

    @IsNotEmpty()
    @IsString()
    parent_id: string;

  }

    export class shareFolderDtO{
      @IsNotEmpty()
      @IsArray({message: 'Email must be an array'})
      @ArrayNotEmpty({ message: 'At least one email must be provided'})
      @IsEmail({}, { each: true, message: 'Each email must be a valid email address'})
      email:string[]

      @IsNotEmpty()
      @IsString()
      link:string

      @IsNotEmpty()
      @IsString()
      message:string
    }
  
  
  
  export class saveLinkedFolderDto {

    @IsArray()
    @ArrayNotEmpty({ message: 'No Linked Folder have added' })
    @IsString({ each: true })
    folders: string[];

    @IsNotEmpty()
    @IsString()
    parent_id: string;
  }

  export class removeLinkedFolderDto {

    @IsNotEmpty()
    @IsString()
    linked_file_id: string;
  }
  export class DownloadFolderDto{
    @IsArray()
    @ArrayNotEmpty({ message: 'No folder have added' })
    @IsString({ each: true })
    folderIds:string[];

    @IsBoolean({message: 'isAnnotation must be a boolean value'})
    @IsOptional()
    isAnnotations:boolean

  }

  export class DownloadDocumentDto{
    @IsArray()
    @ArrayNotEmpty({ message: 'No Document have added' })
    @IsString({ each: true })
    folderIds:string[];

    @IsBoolean({message: 'isAnnotation must be a boolean value'})
    @IsOptional()
    isAnnotations:boolean

  }

  export class AdvanceSearchDto {

    @IsNotEmptyObject()
    filter:object
  }

  export class AddFileMarkerDto {

    @IsArray()
    @IsString({ each: true })
    folderMarkIds:string[];
  }

  export class SubClaimantListDto {
    @IsString()
    @IsNotEmpty()
    claimant_number: string;

    @IsString()
    @IsOptional()
    search: string;
  }

  export class FullTreeListDto {
    @IsNotEmpty()
    @IsString()
    file_number: string;

    @IsNotEmpty()
    @IsString()
    folder_type: string;

    @IsString()
    @IsOptional()
    division: string;
  }

  export class DuplicateFileDto{

    @IsNotEmpty()
    duplicate_file_id: string[];

    @IsNotEmpty()
    @IsString()
    source_file_id: string;
  }

  export class MailFileUploadDTO {
  
    @IsString()
    @IsOptional()
    file_name: string;

    @IsString()
    @IsOptional()
    file_number: string;

    @IsString()
    @IsOptional()
    folder_type: string;

    @IsArray()
    @IsOptional()
    tempIds: string[];

    @IsArray()
    @IsOptional()
    dup_files: string[];
  }

  // export class SubClaimantListDto {
  //   @IsNotEmptyObject()
  //   @ValidateNested()
  //   @Type(() => FilterDto)
  //   filter: FilterDto;
  // }
