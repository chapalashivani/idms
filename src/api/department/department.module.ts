import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Department } from "src/common/entities/department.entity";
import { DepartmentController } from "./department.controller";
import { DepartmentService } from "./department.service";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { Account } from "src/common/entities/account.entity";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [DepartmentController],
  providers: [
    DepartmentService,
    JwtService,
    AuthService,
    MailService,
  ],
})
export class DepartmentModule {}
