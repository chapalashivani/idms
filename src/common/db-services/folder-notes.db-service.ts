import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { FolderNotes } from "../entities/folder-notes.entity";

@Injectable()
export class FolderNotesTableDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(FolderNotes)
    private readonly folderNotesRepository: Repository<FolderNotes>
  ) {}

  async save(payload: FolderNotes): Promise<FolderNotes> {
    try {
      return await this.folderNotesRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<FolderNotes>): Promise<any> {
    try {
      return await this.folderNotesRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<FolderNotes>): Promise<any> {
    try {
      return await this.folderNotesRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<FolderNotes>): Promise<any> {
    try {
      return await this.folderNotesRepository.findAndCount(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}
