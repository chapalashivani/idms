import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  NotFoundException,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { sendOtpDto, VerifyOtpDto, ReSendOtpDto } from "./dto/auth.dto";
import { Request,Response } from "express";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { sendOtpResponse } from "./types/authResponse.type";
import { AuthGuard } from "src/guard/auth.guard";
import { AccountService } from "../account/account.service";
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly accountService: AccountService,
    private readonly i18n: I18nIdmsService,
  ) {}

  @Post("send-otp")
  async sendOtp(@Body() body: sendOtpDto, @Req() req: Request, @Res() res: Response) {
    const { username, password, client } = body;
    return await this.authService.sendOtp(req, res, username, password, client);
  }

  @Post("login")
  async Login(@Body() verifyOtpDto: VerifyOtpDto,@Req() req: Request, @Res() res: Response): Promise<any> {
    return await this.authService.verifyOtp(req,res,verifyOtpDto)
  }

  @Get("/my_profile")
  @UseGuards(AuthGuard)
  async profileDetails(@Req() req: Request, @Res() res: Response): Promise<any> {
    return await this.authService.getProfile(req,res)
  }

  @Post('reSend-otp')
  async reSendOtp(@Body() body: ReSendOtpDto, @Res() res: Response, @Req() req: Request) {
    const { username } = body;
    return await this.authService.reSendOtp(username, req, res);
  }



  @UseGuards(AuthGuard)
  @Post("logout")
  async logOut(@Res() res: Response, @Req() req: Request) {
    return await this.accountService.logout(res,req)
  }

}
