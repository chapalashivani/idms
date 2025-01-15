import { IsNotEmpty, IsNumber, IsString } from "class-validator";


export class MarkedPageCreateDTO {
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

export class MarkedPageDTO {
    
    @IsNotEmpty()
    @IsString()
    folder: string;
}

export class UpdateMarkedPageDTO {

    @IsNotEmpty()
    @IsString()
    page_mark:string;
}
