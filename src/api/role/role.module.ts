import { Module } from "@nestjs/common";
import { RoleService } from "./role.service";
import { RoleController } from "./role.controller";
import { RoleEntity } from "./entity/role.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { LdapService } from "../ldap/ldap.service";
import { OtpService } from "../otp/otp.service";
import { RolePermissionEntity } from "../permission/entity/permission.entity";

@Module({
  imports: [TypeOrmModule.forFeature([RoleEntity, RolePermissionEntity]), I18nIdmsModule],
  controllers: [RoleController],
  providers: [RoleService, LdapService, OtpService],
})
export class RoleModule {}
