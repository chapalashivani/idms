import { MailService } from "../mail/mail.service";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { JwtService } from "@nestjs/jwt";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { VerifyOtpDto } from "./dto/auth.dto";
import { ConfigService } from "@nestjs/config";
import { RoleDbService } from "src/common/db-services/role.db-service";
export declare class AuthService {
    private readonly accountDbService;
    private readonly roleDbService;
    private mailService;
    private readonly i18n;
    private readonly jwtService;
    private readonly configService;
    constructor(accountDbService: AccountDbService, roleDbService: RoleDbService, mailService: MailService, i18n: I18nIdmsService, jwtService: JwtService, configService: ConfigService);
    sendOtp(userName: string, password: string, client: string): Promise<any>;
    verifyOtp(req: any, res: any, verifyOtpDto: VerifyOtpDto): Promise<any>;
    generateOtp(): {
        otp: string;
        expiresAt: Date;
    };
    generateToken(payload: object): Promise<{
        access_token: string;
    }>;
    verifyToken(token: any): Promise<any>;
    checkUserStatus(valid: any): Promise<any>;
    getProfile(req: any, res: any): Promise<any>;
}
