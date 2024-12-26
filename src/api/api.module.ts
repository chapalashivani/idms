import { Module } from "@nestjs/common";
import { OtpModule } from "./otp/otp.module";
import { JwtModule } from "@nestjs/jwt";
import { I18nIdmsModule } from "./i18n/i18nIdms.module";
import { AccountModule } from "./account/account.module";
import { RoleModule } from "./role/role.module";
import { PermissionModule } from "./permission/permission.module";
import { MailModule } from "./mail/mail.module";
import { RedisModule } from "./redis/redis.module";
import { AuthModule } from "./auth/auth.module";
import { ConfiggModule } from "./config/config.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { DepartmentModule } from "./department/department.module";

@Module({
  imports: [
    OtpModule,
    JwtModule,
    I18nIdmsModule,
    DepartmentModule,
    // AccountModule,
    // RoleModule,
    // PermissionModule,
    MailModule,
    RedisModule,
    AuthModule,
    ConfiggModule,
  ],
  providers: [],
})
export class ApiModule {}
