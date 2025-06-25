import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Groups } from "../entities/group.entity";
import { ExceptionTable } from "../entities/exception.entity";

@Injectable()
export class ExceptionDbService {
  constructor(private readonly i18n: I18nIdmsService) {}
  @InjectRepository(ExceptionTable)
  private readonly exceptionRepository: Repository<ExceptionTable>;

  async save(payload: ExceptionTable): Promise<ExceptionTable> {
    try {
      return await this.exceptionRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async update(payload: ExceptionTable): Promise<ExceptionTable> {
    try {
      return await this.exceptionRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<ExceptionTable>): Promise<any> {
    try {
      return await this.exceptionRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<ExceptionTable>): Promise<any> {
    try {
      return await this.exceptionRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<ExceptionTable>): Promise<any> {
    try {
      return await this.exceptionRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}
