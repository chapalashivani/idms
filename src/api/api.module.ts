import { Module } from "@nestjs/common";
// import { LdapModule } from "./ldap/ldap.module";
import { OtpModule } from "./otp/otp.module";
import { JwtModule } from "@nestjs/jwt";
import { FolderModule } from "./folder/folder.module";
import { FileModule } from "./file/file.module";
import { TeamModule } from "./team/team.module";
import { I18nIdmsModule } from "./i18n/i18nIdms.module";
import { AuditModule } from "./audit/audit.module";
import { DepartmentModule } from "./department/department.module";
import { AccountModule } from "./account/account.module";
import { RoleModule } from "./role/role.module";
import { PermissionModule } from "./permission/permission.module";
import { MailModule } from "./mail/mail.module";
import { RedisModule } from "./redis/redis.module";
import { AuthModule } from "./auth/auth.module";
import { MongodbDataModule } from './mongodb-data/mongodb-data.module';
import { ConfiggModule } from "./config/config.module";
import { EntitySettingsModule } from "./entity-settings/entity-settings.module";
// import { ElasticSearchModule } from "./elastic_search/elasticsearch.module";

@Module({
  imports: [
  
  // LdapModule,
    OtpModule,
    JwtModule,
    FolderModule,
    FileModule,
    TeamModule,
    I18nIdmsModule,
    AuditModule,
    DepartmentModule,
    AccountModule,
    RoleModule,
    PermissionModule,
    MailModule,
    RedisModule,
    AuthModule,
    MongodbDataModule,
    ConfiggModule,
   EntitySettingsModule
    // ElasticSearchModule,
  ],
  providers: [],
})
export class ApiModule {}
