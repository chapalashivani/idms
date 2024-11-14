import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  NotFoundException,
  Post,
  Res,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { VerifyOtpDto } from "../account/dto/account.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("send-otp")
  async sendOtp(@Body() body) {
    const { username, password, client } = body;

    if (
      !client ||
      !["ATIC", "ATRMS", "BM2", "agiratech", "agira"].includes(client)
    ) {
      throw new HttpException("invalid client", HttpStatus.BAD_REQUEST);
    }
    const data = await this.authService.sendOtp(username, password, client);
    return {
      message: "OTP have send successfully",
      data: data,
      statusCode: HttpStatus.OK,
    };
  }

  @Post("login")
  async Login(@Body() verifyOtpDto: VerifyOtpDto): Promise<any> {
    return await this.authService.verifyOtp(verifyOtpDto)
  }
}
