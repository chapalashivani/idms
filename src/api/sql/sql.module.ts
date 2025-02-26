import { Module } from "@nestjs/common";
import { SqlService } from "./sql.service";
import { SqlController } from "./sql.controller";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { MulterModule } from "@nestjs/platform-express";
import { fileFilter } from "src/utility/file-upload.util";
import { SocketModule } from "src/api/socket/socket.module";
import { ConfigModule, ConfigService } from "@nestjs/config";

@Module({
  imports: [
    MulterModule.registerAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: async (configService: ConfigService) => ({
            limits: {
              fileSize:
                parseInt(configService.get<string>("file.size_limit"))
            },
            fileFilter,
          }),
        }),
    DbServicesModule,
    SocketModule
  ],
  controllers: [SqlController],
  providers: [SqlService, AuthService, MailService, JwtService],
})
export class SqlModule {}
