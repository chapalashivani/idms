import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditLogEntity } from './entity/audit.entity';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class AuditService implements OnModuleInit {
  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly auditRepository: Repository<AuditLogEntity>,
		private eventEmitter: EventEmitter2,
  ) {}
  onModuleInit(): any {
    this.eventEmitter.on('event.data.audit', this.create.bind(this));
  }

	async create(data: AuditLogEntity): Promise<any> {
		try {
			const audit = this.auditRepository.create(data)
			await this.auditRepository.save(audit)
		} catch (error) {
			console.log('can not create audit trail', error);
		}
	}
}
