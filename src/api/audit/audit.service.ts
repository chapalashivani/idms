import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { AuditLog, MailAudit } from "src/common/entities/audit.entity";
import { Repository } from "typeorm";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { promises } from "dns";

@Injectable()
export class AuditService implements OnModuleInit {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepository: Repository<AuditLog>,
    @InjectRepository(MailAudit)
    private readonly mailAuditRepository: Repository<MailAudit>,
    private eventEmitter: EventEmitter2
  ) {}
  onModuleInit(): any {
    this.eventEmitter.on("event.data.audit", this.create.bind(this));
    this.eventEmitter.on("event.data.mailAudit", this.mailAudit.bind(this));
  }

  async create(data: AuditLog): Promise<any> {
    try {
      const audit = await this.auditRepository.create(data);
      await this.auditRepository.save(audit);
    } catch (error) {
      console.log("can not create audit trail", error);
    }
  }

  async mailAudit(data: MailAudit): Promise<any> {
    try {
      const mailAudit = await this.mailAuditRepository.create(data);
      await this.mailAuditRepository.save(mailAudit);
    } catch (error) {
      console.log("can not create audit trail", error);
    }
  }
}
