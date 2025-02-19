import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FileTreeSettings } from "../entities/file-tree-settings.entity";
import { DrawerSettings } from "../entities/drawer-settings.entity";
import { FileSettings } from "../entities/file-settings.entity";

@Injectable()
export class FileSettingsTableDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(FileSettings)
    private readonly fileSettingsRepository: Repository<FileSettings>
  ) {}

  async save(
    payload: FileSettings | FileSettings[]
  ): Promise<FileSettings | FileSettings[]> {
    try {
      if (Array.isArray(payload)) {
        return await this.fileSettingsRepository.save(payload);
      } else {
        return await this.fileSettingsRepository.save(payload);
      }
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<FileSettings>): Promise<any> {
    try {
      return await this.fileSettingsRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<FileSettings>): Promise<any> {
    try {
      return await this.fileSettingsRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<FileSettings>): Promise<any> {
    try {
      return await this.fileSettingsRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAll(payload): Promise<any> {
    try {
      return await this.fileSettingsRepository.find(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}