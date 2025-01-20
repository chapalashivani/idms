import {
    Exclude,
    Expose,
    plainToInstance,
    Transform,
    Type,
  } from "class-transformer";
  import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
  
  @Exclude()
  export class PageMarkerListResponseDto {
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
  