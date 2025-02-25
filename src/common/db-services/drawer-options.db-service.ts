import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { DrawerOptions } from "../entities/drawer-option.entity";

@Injectable()
export class DrawerOptionsTableDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(DrawerOptions)
    private readonly drawerOptionsRepository: Repository<DrawerOptions>
  ) {}

  async save(payload: DrawerOptions): Promise<DrawerOptions> {
    try {
      return await this.drawerOptionsRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<DrawerOptions>): Promise<any> {
    try {
      return await this.drawerOptionsRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<DrawerOptions>): Promise<any> {
    try {
      return await this.drawerOptionsRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<DrawerOptions>): Promise<any> {
    try {
      return await this.drawerOptionsRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findByIds(payload): Promise<any> {
    try {
        return await this.drawerOptionsRepository.findByIds(payload);
    } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAll(): Promise<any> {
    try {
      return await this.drawerOptionsRepository.find();
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}