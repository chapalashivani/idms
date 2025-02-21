import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller";
import { AccountService } from "./account.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketGateway } from "src/api/socket/socket.gateway";
import { SocketService } from "src/api/socket/socket.service";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [DbServicesModule, SocketModule],
  controllers: [AccountController],
  providers: [AccountService, AuthService, MailService, JwtService ]
})
export class AccountModule {}
