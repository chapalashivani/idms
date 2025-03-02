import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { DrawerOptions } from "../entities/drawer-option.entity";
import { FileOptions } from "../entities/file-options.entity";

@Injectable()
export class FileOptionsTableDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(FileOptions)
    private readonly fileOptionsRepository: Repository<FileOptions>
  ) {}

  async save(payload: FileOptions): Promise<FileOptions> {
    try {
      return await this.fileOptionsRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async saveMultiple(payload: FileOptions[]): Promise<FileOptions[]> {
    try {
      return await this.fileOptionsRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<FileOptions>): Promise<any> {
    try {
      return await this.fileOptionsRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<FileOptions>): Promise<any> {
    try {
      return await this.fileOptionsRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<FileOptions>): Promise<any> {
    try {
      return await this.fileOptionsRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findByIds(payload): Promise<any> {
    try {
        return await this.fileOptionsRepository.findByIds(payload);
    } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAll(): Promise<any> {
    try {
      return await this.fileOptionsRepository.find();
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async unSelectAll(): Promise<any> {
    try {
      return await this.fileOptionsRepository.query(`UPDATE tbl_file_options SET is_selected = false`);
 
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}