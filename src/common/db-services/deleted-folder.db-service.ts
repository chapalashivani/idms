import { Injectable } from "@nestjs/common";
import { InjectConnection, InjectRepository } from "@nestjs/typeorm";
import {
  Connection,
  FindManyOptions,
} from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TreeRepository } from "typeorm";
import { DeletedFolder } from "../entities/deleted-folder.entity";
@Injectable()
export class DeletedFolderDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    @InjectRepository(DeletedFolder)
    private readonly DeletedFolderRepository: TreeRepository<DeletedFolder>,
    @InjectConnection() private readonly connection: Connection
  ) {}

  async save(payload: DeletedFolder): Promise<DeletedFolder> {
    try {
      return await this.DeletedFolderRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async saveMultiple(payload: DeletedFolder[]): Promise<DeletedFolder[]> {
    try {
      return await this.DeletedFolderRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: any): Promise<DeletedFolder> {
    try {
      let folder = await this.DeletedFolderRepository.findOne(query);
      if (folder) {
        let treeData = await this.DeletedFolderRepository.findDescendantsTree(folder, {
          relations: query?.relations,
          depth: query?.depth,
        });
        let sortedData = await this.sortTreeByCreatedAtASC([treeData]);
        return sortedData[0];
      } else {
        return;
      }
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOneSortDesc(query: any): Promise<DeletedFolder> {
    try {
      let folder = await this.DeletedFolderRepository.findOne(query);
      if (folder) {
        let treeData = await this.DeletedFolderRepository.findDescendantsTree(folder, {
          relations: query?.relations,
          depth: query?.depth,
        });
        let sortedData = await this.sortTreeByCreatedAtDESC([treeData]);
        return sortedData[0];
      } else {
        return;
      }
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findDescendantsTree(folder: any): Promise<DeletedFolder> {
    try {
      return await this.DeletedFolderRepository.findDescendantsTree(folder);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<DeletedFolder>): Promise<any> {
    try {
      return await this.DeletedFolderRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(query: FindManyOptions<DeletedFolder>): Promise<any> {
    try {
      let totalData = await this.DeletedFolderRepository.findAndCount(query);
      let sortData = await this.sortTreeByUpdatedAtASC(totalData[0]);
      return [sortData, totalData[1]];
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async sortTreeByCreatedAtDESC(folder: any[]): Promise<any[]> {
    if (!Array.isArray(folder)) return []; // Ensure folder is an array

    return await Promise.all(
      folder.map(async (node) => ({
        ...node,
        sub_folder: node.sub_folder?.length
          ? (await this.sortTreeByCreatedAtDESC(node.sub_folder)) // Recursively sort subfolders
              .sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime()
              ) // Sort oldest first
          : [],
      }))
    );
  }

  async sortTreeByCreatedAtASC(folder: any[]): Promise<any[]> {
    if (!Array.isArray(folder)) return []; // Ensure folder is an array

    return await Promise.all(
      folder.map(async (node) => ({
        ...node,
        sub_folder: node.sub_folder?.length
          ? (await this.sortTreeByCreatedAtASC(node.sub_folder)) // Recursively sort subfolders
              .sort(
                (a, b) =>
                  new Date(a.created_at).getTime() -
                  new Date(b.created_at).getTime()
              ) // Sort oldest first
          : [],
      }))
    );
  }

  async sortTreeByUpdatedAtASC(folder: any[]): Promise<any[]> {
    if (!Array.isArray(folder)) return [];

    return await Promise.all(
      folder.map(async (node) => ({
        ...node,
        sub_folder: node.sub_folder?.length
          ? (await this.sortTreeByCreatedAtASC(node.sub_folder)).sort(
              (a, b) =>
                new Date(a.updated_at).getTime() -
                new Date(b.updated_at).getTime()
            )
          : [],
      }))
    );
  }

  async findAndCountTree(
    query: FindManyOptions<DeletedFolder>,
    filter?: boolean
  ): Promise<any> {
    try {
      if (!filter) {
        let [data, count] = await this.DeletedFolderRepository.findAndCount(query);
        let data1 = await Promise.all(
          data.map(async (i) => {
            const ancestors = await this.DeletedFolderRepository.findAncestors(i);
            return ancestors.find((ancestor) => ancestor.is_root);
          })
        );
        const uniqueData = Array.from(
          new Map(data1.map((item) => [item.id, item])).values()
        );
        const removedCount = data.length - uniqueData.length;
        return [uniqueData, count - removedCount];
      } else {
        return await this.DeletedFolderRepository.findAndCount(query);
      }
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAncestors(query: any): Promise<DeletedFolder> {
    try {
      let folder = await this.DeletedFolderRepository.findOne(query);
      return await this.DeletedFolderRepository.findAncestorsTree(folder, {
        relations: query?.relations,
      });
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async update(condition: any, updateData: Partial<DeletedFolder>): Promise<any> {
    try {
      return await this.DeletedFolderRepository.update(condition, updateData);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }
}
