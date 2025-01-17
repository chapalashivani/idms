import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FileTreeSettings } from "../entities/file-tree-settings.entity";

@Injectable()
export class FileTreeSettingsTableDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(FileTreeSettings)
    private readonly fileTreeSettingsRepository: Repository<FileTreeSettings>
  ) {}

  async save(
    payload: FileTreeSettings | FileTreeSettings[]
  ): Promise<FileTreeSettings | FileTreeSettings[]> {
    try {
      if (Array.isArray(payload)) {
        return await this.fileTreeSettingsRepository.save(payload);
      } else {
        return await this.fileTreeSettingsRepository.save(payload);
      }
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<FileTreeSettings>): Promise<any> {
    try {
      return await this.fileTreeSettingsRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<FileTreeSettings>): Promise<any> {
    try {
      return await this.fileTreeSettingsRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<FileTreeSettings>): Promise<any> {
    try {
      return await this.fileTreeSettingsRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAll(payload): Promise<any> {
    try {
      return await this.fileTreeSettingsRepository.find(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}
