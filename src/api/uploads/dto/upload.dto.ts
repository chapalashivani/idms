import { File } from 'buffer';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';


export class UploadDto {

  @IsNotEmpty()
  @IsString()
  id: string;
}