import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as crypto from "crypto";
import { Request } from "express";
import { Reflector } from "@nestjs/core";
import { AuthService } from "src/api/auth/auth.service";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private authService: AuthService,
    private reflector: Reflector,
    private readonly i18n: I18nIdmsService
  ) {}

  // private decryptToken(encryptedToken: string): string {
  //     const encryptionKey = this.configService.get<string>('JWT_ENCRYPTION_KEY');
  //     if (!encryptionKey) {
  //         throw new UnauthorizedException('Encryption key is missing');
  //     }

  //     const [iv, encrypted] = encryptedToken.split(':');
  //     const decipher = crypto.createDecipheriv(
  //         'aes-256-cbc',
  //         Buffer.from(encryptionKey, 'hex'),
  //         Buffer.from(iv, 'hex')
  //     );

  //     let decrypted = decipher.update(encrypted, 'hex', 'utf-8');
  //     decrypted += decipher.final('utf-8');

  //     return decrypted;
  // }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    try {
      const isPublic = this.reflector.get<boolean>(
        "isPublic",
        context.getHandler()
      );
      if (!authHeader) {
        throw new UnauthorizedException("Authorization header is missing");
      }

      const token = authHeader.split(" ")[1];
      if (!token) {
        throw new UnauthorizedException("Token is missing");
      }

      // if (isPublic) {
      //   return true;
      // } else if (!isPublic) {
        // const decode = await this.authService.verifyToken(token);
        // request.user = decode;
        return true;
      // } else {
      //   return false;
      // }
    } catch (error) {
      throw new HttpException(
        error.message || this.i18n.getMessage("res.InvalidToken", "en"),
        error.statusCode || HttpStatus.UNAUTHORIZED
      );
    }
  }
}
