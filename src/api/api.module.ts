import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { I18nIdmsModule } from "./i18n/i18nIdms.module";
import { AuthModule } from "./auth/auth.module";
import { OtpModule } from "./otp/otp.module";
import { MailModule } from "./mail/mail.module";
import { AccountModule } from "./account/account.module";
import { DepartmentModule } from "./department/department.module";
import { RoleModule } from "./role/role.module";
import { PermissionModule } from "./permission/permission.module";
import { FolderStructureModule } from "./folder-structure/folder-structure.module";

@Module({
  imports: [
    OtpModule,
    JwtModule,
    I18nIdmsModule,
    MailModule,
    AuthModule,
    AccountModule,
    DepartmentModule,
    RoleModule,
    PermissionModule,
    FolderStructureModule
  ],
  providers: [],
})
export class ApiModule {}
