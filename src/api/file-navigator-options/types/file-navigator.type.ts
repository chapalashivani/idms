import {
    Exclude,
    Expose,
    plainToInstance,
    Transform,
    Type,
  } from "class-transformer";
 
  
  @Exclude()
  export class FileNavigatorOptionsResponseDto {
    @Expose()
    id: string;
  
    @Expose()
    related_files: string;
  
    @Expose()
    relatedfiles_type: string;

    @Expose()
    marked_pages: string;

    @Expose()
    filebar_show: string;

    @Expose()
    filebar_open: string;

  }
  