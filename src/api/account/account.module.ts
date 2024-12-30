import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller";
import { AccountService } from "./account.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";

@Module({
  imports: [DbServicesModule],
  controllers: [AccountController],
  providers: [AccountService, AuthService, MailService, JwtService]
})
export class AccountModule {}
