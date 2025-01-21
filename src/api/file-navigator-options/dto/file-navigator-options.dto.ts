
import {
  IsArray,
  IsEnum,
  IsString,
} from "class-validator";
import { DisplayOptions, RelatedFilesType,FileBarShow,FileBarOpen } from "src/common/entities/file-navigator-options.entity";

export class FileNavigatorOptionsDTO {
  @IsEnum(DisplayOptions) 
  @IsString({ each: true }) 
  related_files: DisplayOptions;

  @IsString()
  @IsEnum(DisplayOptions) 
  marked_pages: DisplayOptions;

  // @IsString()
  // @IsEnum(DisplayOptions)
  // diaries: DisplayOptions;

  // @IsString()
  // @IsEnum(DisplayOptions)
  // tasks: DisplayOptions;

  @IsString()
  @IsEnum(FileBarShow)
  filebar_show: FileBarShow;

  @IsString()
  @IsEnum(FileBarOpen)
  filebar_open: FileBarOpen;

  @IsString()
  @IsEnum(RelatedFilesType)
  relatedfiles_type: RelatedFilesType;
}


  