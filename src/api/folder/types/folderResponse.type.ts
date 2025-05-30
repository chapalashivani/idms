import { Expose, Type } from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";

class SubFolderDto {
    @Expose()
    id: string;
  
    @Expose()
    folder_name: string;
  
    @Expose()
    insured_name: string | null;
  
    @Expose()
    folder_path: string;
  
    @Expose()
    entity_type: string;
  
    @Expose()
    sub_folder_count: number;
  
    @Expose()
    claim_number: string;
  
    @Expose()
    sub_claim_number: string | null;
  
    @Expose()
    is_root: boolean;
  
    @Expose()
    is_manual: boolean;
  
    @Expose()
    folder_properties: any;
  
    @Expose()
    created_at: Date;
  
    @Expose()
    updated_at: Date;
  
    @Expose()
    deleted_at: Date | null;
  
    @Expose()
    is_active: boolean;
  
    @Expose()
    is_deleted: boolean;
  
    @Expose()
    is_duplicate: boolean;
  
    @Expose()
    duplicate_description: string | null;
  
    @Expose()
    @Type(() => SubFolderDto)
    sub_folder: SubFolderDto[];

    @Expose()
    file_number: string;

    @Expose()
    file_name: string
  }
  
  export class FolderResponseDto {
    @Expose()
    id: string;
  
    @Expose()
    folder_name: string;
  
    @Expose()
    insured_name: string | null;
  
    @Expose()
    folder_path: string;
  
    @Expose()
    entity_type: string;
  
    @Expose()
    sub_folder_count: number;
  
    @Expose()
    claim_number: string;
  
    @Expose()
    sub_claim_number: string | null;
  
    @Expose()
    is_root: boolean;
  
    @Expose()
    is_manual: boolean;
  
    @Expose()
    folder_properties: any;
  
    @Expose()
    created_at: Date;
  
    @Expose()
    updated_at: Date;
  
    @Expose()
    deleted_at: Date | null;
  
    @Expose()
    is_active: boolean;
  
    @Expose()
    is_deleted: boolean;
  
    @Expose()
    is_duplicate: boolean;
  
    @Expose()
    duplicate_description: string | null;
  
    @Expose()
    @Type(() => AccountResponseDto)
    created_by: AccountResponseDto;
  
    @Expose()
    @Type(() => SubFolderDto)
    sub_folder: SubFolderDto[];
  
    @Expose()
    linked_files: any[];
  
    @Expose()
    folder_type: string | null;
  
    @Expose()
    department: string | null;

    @Expose()
    file_number: string;

    @Expose()
    file_name: string;
  }

  export class FolderPathResponseDto {
    @Expose()
    id: string;
  
    @Expose()
    folder_path: string;
    
  }