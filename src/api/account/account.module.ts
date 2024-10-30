import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller";
import { AccountService } from "./account.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AccountEntity } from "./entity/account.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { RoleEntity } from "../role/entity/role.entity";
import { DepartmentEntity } from "../department/entity/department.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountEntity, RoleEntity, DepartmentEntity]),
    I18nIdmsModule,
  ],
  controllers: [AccountController],
  providers: [AccountService],
})
export class AccountModule {}
