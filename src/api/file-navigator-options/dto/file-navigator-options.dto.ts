
import {
  IsArray,
  IsEnum,
  IsString,
} from "class-validator";
import { DisplayOptions, RelatedFilesOptions } from "src/common/entities/file-navigator-options.entity";

export class FileNavigatorOptionsDTO {
  @IsArray()
  @IsEnum(RelatedFilesOptions, { each: true }) 
  @IsString({ each: true }) 
  related_files: RelatedFilesOptions[];

  @IsString()
  @IsEnum(DisplayOptions) 
  marked_pages: DisplayOptions;

  @IsString()
  @IsEnum(DisplayOptions)
  diaries: DisplayOptions;

  @IsString()
  @IsEnum(DisplayOptions)
  tasks: DisplayOptions;
}


  