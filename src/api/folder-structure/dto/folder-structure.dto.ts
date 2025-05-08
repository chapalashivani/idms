import { Exclude, Expose, Transform } from "class-transformer";
import { IsNotEmpty, IsObject, IsString } from "class-validator";
import { DepartmentListResponseDto } from "src/api/department/types/departmentResponse.type";


export class FolderStructureDTO {

    @IsNotEmpty({message: 'department must not be empty'})
    @IsString({message: 'department must be a valid uuid string' })
    department: string;

    @IsNotEmpty({ message: "Folder tree Structure must not be empty" })
    @IsObject({ message: "Must be a valid json" })
    folderTreeData: object;

    @IsNotEmpty({ message: 'Version must not be empty' })
    @IsString({ message: 'Version must a valid string' })
    version: string;

    @IsNotEmpty({ message: 'Folder type must not be empty' })
    @IsString({ message: 'Folder type must a valid string' })
    folder_type: string;
}

export class UpdateActiveOrInactiveDto {

    @IsNotEmpty({ message: "id is required" })
    id: string;

    @IsNotEmpty()
    is_active: string;
}

export class FolderStructureByDepartment {
    @IsNotEmpty({ message: "department is required" })
    @IsString({ message: "department must be a valid uuid string" })
    department: string;

    @IsNotEmpty({ message: "folder type is required" })
    @IsString({ message: "folder type id must be a valid uuid string" })
    folder_type: string;
}







