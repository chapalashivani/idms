import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FileTreeSettings } from "../entities/file-tree-settings.entity";
import { DrawerSettings } from "../entities/drawer-settings.entity";

@Injectable()
export class DrawerSettingsTableDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(DrawerSettings)
    private readonly drawerSettingsRepository: Repository<DrawerSettings>
  ) {}

  async save(
    payload: DrawerSettings | DrawerSettings[]
  ): Promise<DrawerSettings | DrawerSettings[]> {
    try {
      if (Array.isArray(payload)) {
        return await this.drawerSettingsRepository.save(payload);
      } else {
        return await this.drawerSettingsRepository.save(payload);
      }
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<DrawerSettings>): Promise<any> {
    try {
      return await this.drawerSettingsRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<DrawerSettings>): Promise<any> {
    try {
      return await this.drawerSettingsRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<DrawerSettings>): Promise<any> {
    try {
      return await this.drawerSettingsRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAll(payload): Promise<any> {
    try {
      return await this.drawerSettingsRepository.find(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}