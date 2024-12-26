import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Account } from "../entities/account.entity";
import { AccountDbService } from "./account.db-service";
import { Role } from "../entities/role.entity";
import { RoleDbService } from "./role.db-service";
import { Department } from "../entities/department.entity";
import { DepartmentDbService } from "./department.db-service";
@Module({
    imports: [
        TypeOrmModule.forFeature([
          Account,
          Role,
          Department
        ])],
    providers: [
        I18nIdmsService,
        AccountDbService,
        RoleDbService,
        DepartmentDbService
    ],
    exports: [
        I18nIdmsService,
        AccountDbService,
        RoleDbService,
        DepartmentDbService
    ],
})
export class DbServicesModule { }
