import { IsString, IsNotEmpty, IsEmail, isNotEmpty } from "class-validator";

export class AdminUserDetailsDTO {

    @IsNotEmpty({message: 'firstname cannot be empty'})
    @IsString({message:'firstname must be a valid string'})
    firstname: string;

    @IsNotEmpty({message: 'lastname cannot be empty'})
    @IsString({message:'lastname must be a valid string'})
    lastname: string;

    @IsNotEmpty({message: 'password cannot be empty'})
    @IsString({message:'password must be a valid string'})
    password: string;

    @IsNotEmpty({message: 'email cannot be empty'})
    @IsString({message:'email must be a valid string'})
    email: string;

}

export class LoginDTO {

    @IsNotEmpty({message: 'email is required'})
    @IsString({ message: 'email must be a valid string'})
    email: string;

    @IsNotEmpty({message:'password is required'})
    @IsString({message:'password must be a valid string'})
    password: string;
    
}