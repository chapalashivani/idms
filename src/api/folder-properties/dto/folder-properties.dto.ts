import { IsBoolean, IsEnum, IsNotEmpty, IsObject, IsOptional, IsString } from "class-validator";
import { FieldType } from "src/common/entities/folder-properties.entity";


export class FolderPropertiesDTO {
    @IsOptional()
    @IsString()
    id:string;

    @IsNotEmpty()
    @IsString()
    field_name: string;

    @IsNotEmpty()
    @IsEnum(FieldType)
    field_type: FieldType;

    @IsNotEmpty()
    @IsString()
    placeholder: string;

    @IsNotEmpty()
    @IsBoolean()
    is_mandatory: boolean;

}