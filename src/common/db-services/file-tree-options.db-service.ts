import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FileTreeOptions } from "../entities/file-tree-options.entity";

@Injectable()
export class FileTreeOptionsTableDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(FileTreeOptions)
    private readonly fileTreeOptionsRepository: Repository<FileTreeOptions>
  ) {}

  async save(payload: FileTreeOptions): Promise<FileTreeOptions> {
    try {
      return await this.fileTreeOptionsRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async saveMultiple(payload: FileTreeOptions[]): Promise<FileTreeOptions[]> {
    try {
      return await this.fileTreeOptionsRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<FileTreeOptions>): Promise<any> {
    try {
      return await this.fileTreeOptionsRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<FileTreeOptions>): Promise<any> {
    try {
      return await this.fileTreeOptionsRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<FileTreeOptions>): Promise<any> {
    try {
      return await this.fileTreeOptionsRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findByIds(payload): Promise<any> {
    try {
        return await this.fileTreeOptionsRepository.findByIds(payload);
    } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAll(): Promise<any> {
    try {
      return await this.fileTreeOptionsRepository.find();
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async unSelectAll(): Promise<any> {
    try {
      return await this.fileTreeOptionsRepository.query(`UPDATE tbl_file_tree_options SET is_selected = false`);

    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}