import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class StatusDTO {
    
    @IsOptional()
    @IsString()
    task: string;
}

