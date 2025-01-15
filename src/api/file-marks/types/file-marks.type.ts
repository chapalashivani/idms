import {
    Exclude,
    Expose,
    plainToInstance,
    Transform,
    Type,
  } from "class-transformer";
  import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
  import { FolderPropertiesListResponseDto } from "src/api/folder-properties/types/folder-properties.type";
  
  @Exclude()
  export class FileMarkerListResponseDto {
    @Expose()
    id: string;
  
    @Expose()
    marker_label: string;
  
    @Expose()
    marker_color: string;
  
    @Expose()
    @Type(() => AccountResponseDto)
    created_by: AccountResponseDto;
  
    @Expose()
    created_at: Date;
  }
  