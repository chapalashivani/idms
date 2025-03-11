import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";

@Exclude()
export class PageMarkerResponseDto {
  @Expose()
  id: string;

  @Expose()
  marker_label: string;

  @Expose()
  marker_color: string;

}


@Exclude()
export class FolderResponseDto {
  @Expose()
  id: string;

  @Expose()
  @Type(() => FolderResponseDto)
  parent:FolderResponseDto

}

@Exclude()
export class MarkedPageListResponseDto {
  @Expose()
  id: string;

  @Expose()
  page_number: string;

  @Expose()
  page_name: string;

  @Expose()
  @Type(() => PageMarkerResponseDto)
  page_mark: PageMarkerResponseDto;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  @Type(() => FolderResponseDto)
  folder: FolderResponseDto;

  @Expose()
  created_at: Date;

  @Expose()
  is_marked: boolean;
}

