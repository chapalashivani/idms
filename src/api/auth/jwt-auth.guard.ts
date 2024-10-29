import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as crypto from 'crypto';
import { Request } from "express";

@Injectable()
export class JwtAuthGuard implements CanActivate {

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
    ){}

    private decryptToken(encryptedToken: string): string {
        const encryptionKey = this.configService.get<string>('JWT_ENCRYPTION_KEY');
        if (!encryptionKey) {
            throw new UnauthorizedException('Encryption key is missing');
        }

        const [iv, encrypted] = encryptedToken.split(':');
        const decipher = crypto.createDecipheriv(
            'aes-256-cbc',
            Buffer.from(encryptionKey, 'hex'),
            Buffer.from(iv, 'hex')
        );

        let decrypted = decipher.update(encrypted, 'hex', 'utf-8');
        decrypted += decipher.final('utf-8');

        return decrypted;
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {

        const request = context.switchToHttp().getRequest<Request>();
        const authHeader = request.headers.authorization;

        if (!authHeader) {
            throw new UnauthorizedException('Authorization header is missing');
        }

        const encryptedToken = authHeader.split(' ')[1];
        if (!encryptedToken) {
            throw new UnauthorizedException('Token is missing');
        }

        try {
            const decryptedToken = this.decryptToken(encryptedToken);
            const decodedToken = this.jwtService.decode(decryptedToken) as any;

            request.user = {
                email: decodedToken.email,
                firstname: decodedToken.firstname,
                lastname: decodedToken.lastname,
                group: decodedToken.group,
                ...decodedToken
            };

            return true;
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}
