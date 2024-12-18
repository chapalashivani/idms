import { Exclude, Expose } from "class-transformer";

@Exclude()
export class FolderStructureResponseDto {
  @Expose()
  id: number;

  @Expose()
  version: string;

  @Expose()
  status: string;

  @Expose()
  department: string;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}

@Exclude()
export class CreateClaimResponseDto {
  @Expose()
  folderId: string;

  @Expose()
  folderName: string;

  @Expose()
  folderType: string;

  @Expose()
  claimNumber: string;
}

@Exclude()
export class FolderStructureDataByName {
  @Expose()
  id: number;

  @Expose()
  folderTreeData: string;
  
}

@Exclude()
export class FolderName {
  @Expose()
  id: number;

  @Expose()
  rootFolderName: string;
  
}

