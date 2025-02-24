import { IsBoolean, IsEnum, IsNotEmpty, IsObject, IsOptional, IsString } from "class-validator";
import { FieldType } from "src/common/entities/folder-properties.entity";


export class FolderPropertiesDTO {
    @IsOptional()
    @IsString()
    id:string;

    @IsNotEmpty()
    @IsString()
    label: string;

    @IsNotEmpty()
    @IsEnum(FieldType)
    field_type: FieldType;

    @IsOptional()
    @IsString()
    placeholder: string;

    @IsNotEmpty()
    @IsBoolean()
    is_mandatory: boolean;

}