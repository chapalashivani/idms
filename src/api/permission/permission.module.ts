import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RolePermissionEntity } from "./entity/permission.entity";
import { PermissionController } from "./permission.controller";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { PermissionService } from "./permission.service";

@Module({
  imports: [TypeOrmModule.forFeature([RolePermissionEntity]), I18nIdmsModule],
  controllers: [PermissionController],
  providers: [PermissionService],
})
export class PermissionModule {}
