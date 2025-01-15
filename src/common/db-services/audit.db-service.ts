import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Audit } from "../entities/audit.entity";

@Injectable()
export class AuditDbService {
  constructor(private readonly i18n: I18nIdmsService) {}
  @InjectRepository(Audit)
  private readonly auditRepository: Repository<Audit>;

  async save(payload: Audit): Promise<Audit> {
    try {
      return await this.auditRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async update(payload: Audit): Promise<Audit> {
    try {
      return await this.auditRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<Audit>): Promise<any> {
    try {
      return await this.auditRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<Audit>): Promise<any> {
    try {
      return await this.auditRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<Audit>): Promise<any> {
    try {
      return await this.auditRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}
