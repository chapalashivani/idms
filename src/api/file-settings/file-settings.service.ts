import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { FileOptionsTableDbService } from "src/common/db-services/file-options.db-service";
import { FileSettingsTableDbService } from "src/common/db-services/file-settings.db-service";
import { FileOptions } from "src/common/entities/file-options.entity";
import { FileSettings } from "src/common/entities/file-settings.entity";
import {
  CreateFileSettingsDto,
  UpdateFileSettingsDto,
} from "./dto/file-setting.dto";
import {
  FileOptionDto,
  FileSettingsResponseDto,
} from "./types/file-settings.dto";

@Injectable()
export class FileSettingsService {
  constructor(
    private readonly i18n: I18nIdmsService,
    private fileOptionsTableDbService: FileOptionsTableDbService,
    private fileSettingsTableDbService: FileSettingsTableDbService
  ) {}

  async createFileOptions(req, res, body): Promise<any> {
    try {
      const existingOption = await this.fileOptionsTableDbService.findOne({
        where: { name: body.name },
      });

      if (existingOption) {
        throw new CustomError({ code: 11015, source: "File option" });
      }
      const fileOptionBind = await new FileOptions().bind({
        name: body.name,
        created_by: req?.user?.id,
        key:body.key
      });
      const createFileOption =
        await this.fileOptionsTableDbService.save(fileOptionBind);

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "File option" },
          "en",
          {
            id: createFileOption?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createFileSettings(
    req,
    res,
    createFileSettingsDto: CreateFileSettingsDto[]
  ): Promise<any> {
    try {
      const settingsPromises = createFileSettingsDto.map(
        async (createFileSettingsDto) => {
          const { name, option_ids, ...settingsData } = createFileSettingsDto;

          const existingSetting = await this.fileSettingsTableDbService.findOne(
            {
              where: { name },
            }
          );

          if (existingSetting) {
            throw new CustomError({ code: 11015, source: "File setting" });
          }

          const options = option_ids
            ? await this.fileOptionsTableDbService.findByIds(option_ids)
            : [];

          const newSettings = new FileSettings();
          newSettings.bind({
            ...settingsData,
            name,
            file_options: options,
          });

          return newSettings;
        }
      );

      const fileSettings = await Promise.all(settingsPromises);

      const savedSettings =
        await this.fileSettingsTableDbService.save(fileSettings);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "create", source: "File settings" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateFileSettings(
    req,
    res,
    updateFileSettingsDto: UpdateFileSettingsDto[]
  ): Promise<any> {
    try {
      const updatePromises = updateFileSettingsDto.map(
        async (updateFileSettingsDto) => {
          const { id, name, option_ids, ...updateData } = updateFileSettingsDto;

          const existingSettings =
            await this.fileSettingsTableDbService.findOne({
              where: { id },
            });

          if (!existingSettings) {
            throw new CustomError({ code: 11002, source: "File setting" });
          }

          if (name && name !== existingSettings.name) {
            const duplicateNameSetting =
              await this.fileSettingsTableDbService.findOne({
                where: { name },
              });

            if (duplicateNameSetting) {
              throw new CustomError({ code: 11015, source: "File setting" });
            }
          }

          const options = option_ids
            ? await this.fileOptionsTableDbService.findByIds(option_ids)
            : existingSettings.file_options;

          existingSettings.bind({
            ...updateData,
            name,
            file_options: options,
          });

          return existingSettings;
        }
      );

      const updatedFileSettings = await Promise.all(updatePromises);

      const savedSettings = await this.fileSettingsTableDbService.save(
        updatedFileSettings
      );

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "update", source: "File settings" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllsettings(req, res): Promise<any> {
    try {
      const result = await this.fileSettingsTableDbService.find({
        relations: ["created_by", "file_options"],
      });
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "File settings" },
          "en",
          plainToInstance(FileSettingsResponseDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllFileOptions(req, res): Promise<any> {
    try {
      const result = await this.fileOptionsTableDbService.findAll();
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "File options" },
          "en",
          plainToInstance(FileOptionDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
