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

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("send-otp")
  async sendOtp(@Body() body:sendOtpDto,@Req() req: Request, @Res() res: Response) {
    const { username, password, client } = body;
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
