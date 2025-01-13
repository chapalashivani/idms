import {
    ArrayNotEmpty,
    IsArray,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
  } from "class-validator";
  
  export class CreateFileMarksDTO {
    @IsNotEmpty({ message: "marker label cannot be empty" })
    @IsString({ message: "marker label name must be a valid string" })
    marker_label: string;
  
    @IsNotEmpty({ message: " marker color cannot be empty" })
    @IsString({ message: "marker color must be a valid string" })
    marker_color: string;
  
  
  }
  

  