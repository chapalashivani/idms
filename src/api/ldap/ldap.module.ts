import { Module } from '@nestjs/common';
import { LdapService } from './ldap.service';
import { LdapController } from './ldap.controller';
import { OtpService } from 'src/api/otp/otp.service';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';


@Module({
    imports:[
        JwtModule.registerAsync({
            imports:[ConfigModule],
            inject: [ConfigService],
            useFactory: async ( configService: ConfigService ) => ({
                secret: configService.get<string>('JWT_SECRET'),
                // signOptions: { expiresIn }
            })
        }),
        // PassportModule
    ],
    providers: [ LdapService, OtpService ],
    controllers: [ LdapController ],
    exports: [ LdapService ]
})
export class LdapModule {}
