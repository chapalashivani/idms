// import { HttpException, Injectable, UnauthorizedException } from "@nestjs/common";
// import { PassportStrategy } from "@nestjs/passport";
// import { Strategy, ExtractJwt } from "passport-jwt";
// import { ConfigService } from "@nestjs/config";
// import { Request, request } from "express";
// import * as crypto from 'crypto';

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy){

//     constructor( private configService: ConfigService ){

//         const jwtSecret = configService.get<string>('JWT_SECRET')

//         super({
//             jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//             ignoreExpiration: false,
//             secretOrKey: jwtSecret,
//             passReqToCallback: true,
//         });
//     }

//     private decryptToken( encryptedToken: string ): string {

//         const encryptionKey = this.configService.get<string>('JWT_ENCRYPTION_KEY');

//         if(!encryptionKey){
//             throw new UnauthorizedException('Encryption key is missing');
//         }

//         const [ iv, encrypted ] = encryptedToken.split(':');
//         const decipher = crypto.createDecipheriv(
//             'aes-256-cbc',
//             Buffer.from(encryptionKey,'hex'),
//             Buffer.from(iv,'hex')
//         );

//         let decrypted = decipher.update(encrypted, 'hex', 'utf-8');
//         decrypted += decipher.final('utf-8');

//         return decrypted;

//     }

//     async validate(req: any, payload: any ){

//         console.log('entering validate')
//         const authHeader = req.headers.authorization;
//         console.log('authHeader: ', authHeader)
//         const encryptedToken = authHeader.split(' ')[1];

//         const decryptedToken = this.decryptToken(encryptedToken);

//         const decodedToken = JSON.parse(decryptedToken);

//         return {
//             email: decodedToken.email,
//             firstname: decodedToken.firstname,
//             lastname: decodedToken.lastname,
//             group: decodedToken.group,
//             ...decodedToken
//         };

//     }
// }