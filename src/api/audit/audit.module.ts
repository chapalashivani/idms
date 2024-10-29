import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuditLogEntity } from "./entity/audit.entity";
import { AuditController } from "./audit.controller";
import { AuditService } from "./audit.service";

@Module({
    imports: [ TypeOrmModule.forFeature([AuditLogEntity]) ],
    controllers: [ AuditController ],
    providers: [ AuditService ]
})

export class AuditModule {}