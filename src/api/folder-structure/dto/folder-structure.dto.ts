import { Exclude, Expose, Transform } from "class-transformer";
import { IsNotEmpty, IsObject, IsString } from "class-validator";


export class FolderStructureDTO {

    @IsNotEmpty({ message: 'rootFolderName must not be empty' })
    @IsString({ message: 'rootFolderName must be a valid string' })
    rootFolderName: string;

    @IsNotEmpty({message: 'version must not be empty'})
    @IsString({message: 'version must be a valid string' })
    version: string;

    @IsNotEmpty({message: 'department must not be empty'})
    @IsString({message: 'department must be a valid uuid string' })
    departmentId: string;

    @IsNotEmpty({ message: "Folder tree Structure must not be empty" })
    @IsObject({ message: "Must be a valid json" })
    folderTreeData: object;
}

export class GetStructureInfoDTO {

    @IsNotEmpty({ message: 'Query parameter id must not be empty' })
    @IsString({ message: 'Query parameter id must be a valid string uuid' })
    id: string;

}

@Exclude()
export class FolderStructureListResponseDTO {
    @Expose()
    id: string;
  
    @Expose()
    version: string;
  
    @Expose()
    is_active: boolean;
  
    @Expose()
    @Transform(({ obj }) => obj.department?.department_name || null)
    department: string;
  
    @Expose()
    created_at: Date;
  
    @Expose()
    updated_at: Date;
}