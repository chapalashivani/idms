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
import { v4 as uuidv4 } from "uuid";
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

  // @Post("login")
  // async Login(@Body() verifyOtpDto: VerifyOtpDto,@Req() req: Request, @Res() res: Response): Promise<any> {
  //   const account = await this.accountService.findByEmailWithRole(verifyOtpDto.email);
  //   if (!account) {
  //     return res.status(400).send(this.i18n.handleError("Invalid user", "en"));
  //   }

  //   const newBrowserId: string = await this.accountService.invalidatePreviousSessions(account);

  //   return await this.authService.verifyOtp(req,res,verifyOtpDto, newBrowserId)
    
  // }

  @Post("login")
  async Login(@Body() verifyOtpDto: VerifyOtpDto, @Req() req: Request, @Res() res: Response): Promise<any> {
  const account = await this.accountService.findByEmailWithRole(verifyOtpDto.email);
  if (!account) {
    return res.status(400).send(this.i18n.handleError("Invalid user", "en"));
  }

  try {
    // First verify OTP with the old browser_id
    const result = await this.authService.verifyOtp(req, res, verifyOtpDto, account.browser_id);

    // Only now, invalidate old sessions and rotate browser_id
    const newBrowserId: string = await this.accountService.invalidatePreviousSessions(account);
    account.browser_id = newBrowserId;
    await this.accountService.saveAccount(account);

    // Update response with new browser_id
    result.data.browser_id = newBrowserId;

    return res.status(200).send(this.i18n.handleSuccess({ actions: "LoggedIn" }, "en", result.data));
  } catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
  }

  @Get("/my_profile")
  @UseGuards(AuthGuard)
  async profileDetails(@Req() req: Request, @Res() res: Response): Promise<any> {
    return await this.authService.getProfile(req,res)
  }

  @Post('reSend-otp')
  async reSendOtp(@Body() body: ReSendOtpDto, @Res() res: Response, @Req() req: Request) {
    const { email } = body;
    return await this.authService.reSendOtp(email, req, res);
  }



  @UseGuards(AuthGuard)
  @Post("logout")
  async logOut(@Res() res: Response, @Req() req: Request) {
    return await this.accountService.logout(res,req)
  }

}
