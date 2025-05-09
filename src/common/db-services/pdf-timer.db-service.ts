import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Permission } from "../entities/permission.entity";
import { PdfEditorDetails } from "../entities/pdf-editer-details.entity";
import { PdfTimer } from "../entities/pdf-timer.entity";

@Injectable()
export class PdfTimerDbService {
  constructor(
    @InjectRepository(PdfTimer)
    private readonly pdfTimerRepository: Repository<PdfTimer>,
    private readonly i18n: I18nIdmsService
  ) {}

  async save(payload: PdfTimer): Promise<PdfTimer> {
    try {
      return await this.pdfTimerRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async saveMultiple(payload: PdfTimer[]): Promise<PdfTimer[]> {
    try {
      return await this.pdfTimerRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async update(payload: PdfTimer): Promise<PdfTimer> {
    try {
      return await this.pdfTimerRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<PdfTimer>): Promise<any> {
    try {
      return await this.pdfTimerRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<PdfTimer>): Promise<any> {
    try {
      return await this.pdfTimerRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<PdfTimer>): Promise<any> {
    try {
      return await this.pdfTimerRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}
