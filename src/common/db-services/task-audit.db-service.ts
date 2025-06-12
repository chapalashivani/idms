import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskAudit } from "../entities/task-audit.entity";

@Injectable()
export class TaskAuditDbService {
  constructor(private readonly i18n: I18nIdmsService) {}
  @InjectRepository(TaskAudit)
  private readonly taskAuditRepository: Repository<TaskAudit>;

  async save(payload: TaskAudit): Promise<TaskAudit> {
    // try {
      return await this.taskAuditRepository.save(payload);
    // } catch (err) {
    //   throw new CustomError({ code: 11004, error: err?.message });
    // }
  }

  async update(payload: TaskAudit): Promise<TaskAudit> {
    try {
      return await this.taskAuditRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<TaskAudit>): Promise<any> {
    try {
      return await this.taskAuditRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<TaskAudit>): Promise<any> {
    try {
      return await this.taskAuditRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<TaskAudit>): Promise<any> {
    try {
      return await this.taskAuditRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}
