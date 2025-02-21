import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Account } from "src/common/entities/account.entity";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { MailService } from "../mail/mail.service";
import { ConfigService } from "@nestjs/config";
import { SocketModule } from "src/api/socket/socket.module";
import { SocketGateway } from "src/api/socket/socket.gateway";
import { SocketService } from "src/api/socket/socket.service";

@Module({
  imports: [DbServicesModule, SocketModule],
  controllers: [AuthController],
  providers: [AuthService, MailService, JwtService, ConfigService, SocketService ],
})
export class AuthModule {}
