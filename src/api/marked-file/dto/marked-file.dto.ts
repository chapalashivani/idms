import { IsNotEmpty, IsNumber, IsString } from "class-validator";


export class MarkedFileCreateDTO {
    @IsNotEmpty()
    @IsNumber()
    page_number: number;

    @IsNotEmpty()
    @IsString()
    page_buffer: string;

    @IsNotEmpty()
    @IsString()
    folder: string;
}

export class MarkedFileDTO {
    
    @IsNotEmpty()
    @IsString()
    folder: string;
}
