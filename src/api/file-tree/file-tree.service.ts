import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { FileTreeOptionsTableDbService } from "src/common/db-services/file-tree-options.db-service";
import { FileTreeOptions } from "src/common/entities/file-tree-options.entity";
import { FileTreeSettings } from "src/common/entities/file-tree-settings.entity";
import {
  CreateFileTreeSettingsDto,
  UpdateFileTreeSettingsDto,
} from "./dto/folder-tree.dto";
import { FileTreeSettingsTableDbService } from "src/common/db-services/file-tree-settings.db-service";
import {
  FileTreeOptionDto,
  FileTreeSettingsResponseDto,
} from "./types/folder-tree.dto";
import { plainToInstance } from "class-transformer";

@Injectable()
export class FileTreeService {
  constructor(
    private readonly i18n: I18nIdmsService,
    private fileTreeOptionsTableDbService: FileTreeOptionsTableDbService,
    private fileTreeSettingsTableDbService: FileTreeSettingsTableDbService
  ) {}

  async createFileTreeOptions(req, res, body): Promise<any> {
    try {
      const existingOption = await this.fileTreeOptionsTableDbService.findOne({
        where: { name: body.name },
      });

      if (existingOption) {
        throw new CustomError({ code: 11015, source: "File tree option" });
      }
      const fileTreeOptionBind = await new FileTreeOptions().bind({
        name: body.name,
        created_by: req?.user?.id,
      });
      const createFileTreeOption =
        await this.fileTreeOptionsTableDbService.save(fileTreeOptionBind);

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "File tree option" },
          "en",
          {
            id: createFileTreeOption?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createFileTreeSettings(
    req,
    res,
    createFileTreeSettingsDtos: CreateFileTreeSettingsDto[]
  ): Promise<any> {
    try {
      const settingsPromises = createFileTreeSettingsDtos.map(
        async (createFileTreeSettingsDto) => {
          const { name, option_ids, ...settingsData } =
            createFileTreeSettingsDto;

          const existingSetting =
            await this.fileTreeSettingsTableDbService.findOne({
              where: { name },
            });

          if (existingSetting) {
            throw new CustomError({ code: 11015, source: "File tree setting" });
          }

          const options = option_ids
            ? await this.fileTreeOptionsTableDbService.findByIds(option_ids)
            : [];

          const newSettings = new FileTreeSettings();
          newSettings.bind({
            ...settingsData,
            name,
            file_tree_options: options,
          });

          return newSettings;
        }
      );

      const fileTreeSettings = await Promise.all(settingsPromises);

      const savedSettings =
        await this.fileTreeSettingsTableDbService.save(fileTreeSettings);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "create", source: "File tree settings" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateFileTreeSettings(
    req,
    res,
    updateFileTreeSettingsDtos: UpdateFileTreeSettingsDto[]
  ): Promise<any> {
    try {
      const updatePromises = updateFileTreeSettingsDtos.map(
        async (updateFileTreeSettingsDto) => {
          const { id, name, option_ids, ...updateData } =
            updateFileTreeSettingsDto;

          const existingSettings =
            await this.fileTreeSettingsTableDbService.findOne({
              where: { id },
            });

          if (!existingSettings) {
            throw new CustomError({ code: 11002, source: "File tree setting" });
          }

          if (name && name !== existingSettings.name) {
            const duplicateNameSetting =
              await this.fileTreeSettingsTableDbService.findOne({
                where: { name },
              });

            if (duplicateNameSetting) {
              throw new CustomError({ code: 11015, source: "File tree setting" });
            }
          }

          const options = option_ids
            ? await this.fileTreeOptionsTableDbService.findByIds(option_ids)
            : existingSettings.file_tree_options;

          existingSettings.bind({
            ...updateData,
            name,
            file_tree_options: options,
          });

          return existingSettings;
        }
      );

      const updatedFileTreeSettings = await Promise.all(updatePromises);

      const savedSettings = await this.fileTreeSettingsTableDbService.save(
        updatedFileTreeSettings
      );

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "update", source: "File tree settings" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllsettings(req, res): Promise<any> {
    try {
      const result = await this.fileTreeSettingsTableDbService.find({
        relations: ["created_by", "file_tree_options"],
      });
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "File tree settings" },
          "en",
          plainToInstance(FileTreeSettingsResponseDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllFileTreeOptions(req, res): Promise<any> {
    try {
      const result = await this.fileTreeOptionsTableDbService.findAll();
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "File tree options" },
          "en",
          plainToInstance(FileTreeOptionDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
