import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  NotFoundException,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { sendOtpDto, VerifyOtpDto } from "./dto/auth.dto";
import { Request,Response } from "express";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly i18n: I18nIdmsService,
  ) {}

  @Post("send-otp")
  async sendOtp(@Body() body: sendOtpDto, @Req() req: Request, @Res() res: Response) {
    const { username, password, client } = body;
    const data = await this.authService.sendOtp(username, password, client);
    return res
      .status(200)
      .send(
        this.i18n.handleSuccess({ actions: "OTP_Sent"}, "en", data)
      );
  }

  @Post("login")
  async Login(@Body() verifyOtpDto: VerifyOtpDto): Promise<any> {
    return await this.authService.verifyOtp(verifyOtpDto)
  }
}
