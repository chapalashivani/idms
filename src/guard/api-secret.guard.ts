import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class ApiSecretGuard implements CanActivate {

    constructor( private readonly configService: ConfigService ){}

    canActivate(context: ExecutionContext): boolean {

        const request = context.switchToHttp().getRequest();
        const secretKey = request.headers['api-secret-key'];

        if( secretKey && secretKey === this.configService.get<string>('API_SECRET_KEY') ){
            return true;
        } else {
            throw new UnauthorizedException('Invalid API secret key')
        }
        
    }

}