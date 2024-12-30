import { AuthService } from "./auth.service";
import { sendOtpDto, VerifyOtpDto } from "./dto/auth.dto";
import { Request, Response } from "express";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
export declare class AuthController {
    private readonly authService;
    private readonly i18n;
    constructor(authService: AuthService, i18n: I18nIdmsService);
    sendOtp(body: sendOtpDto, req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    Login(verifyOtpDto: VerifyOtpDto, req: Request, res: Response): Promise<any>;
    profileDetails(req: Request, res: Response): Promise<any>;
}
