import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuditLogEntity, MailAuditEntity } from "./entity/audit.entity";
import { AuditController } from "./audit.controller";
import { AuditService } from "./audit.service";

@Module({
    imports: [ TypeOrmModule.forFeature([AuditLogEntity, MailAuditEntity]) ],
    controllers: [ AuditController ],
    providers: [ AuditService ]
})

export class AuditModule {}