
import {
  IsArray,
  IsEnum,
  IsString,
} from "class-validator";
import { DisplayOptions, RelatedFilesOptions } from "src/common/entities/file-navigator-options.entity";

export class FileNavigatorOptionsDTO {
  @IsArray()
  @IsEnum(RelatedFilesOptions, { each: true }) // Validate each value in the array
  @IsString({ each: true }) // Ensure values are strings
  related_files: RelatedFilesOptions[];

  @IsString()
  @IsEnum(DisplayOptions) // Validate against DisplayOptions enum
  marked_pages: DisplayOptions;

  @IsString()
  @IsEnum(DisplayOptions)
  diaries: DisplayOptions;

  @IsString()
  @IsEnum(DisplayOptions)
  tasks: DisplayOptions;
}


  