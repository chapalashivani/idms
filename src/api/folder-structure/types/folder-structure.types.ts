import {
    Exclude,
    Expose,
    plainToInstance,
    Transform,
    Type,
  } from "class-transformer";
  import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
  
  @Exclude()
  export class FolderPropertiesListResponseDto {
    @Expose()
    id: string;
  
    @Expose()
    field_name: string;
  
    @Expose()
    field_type: string;
  
    @Expose()
    placeholder: string;
  
    @Expose()
    is_mandatory: string;
  
    @Expose()
    @Type(() => AccountResponseDto)
    created_by: AccountResponseDto;
  
    @Expose()
    created_at: Date;
  }