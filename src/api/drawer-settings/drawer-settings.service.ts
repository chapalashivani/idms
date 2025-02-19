import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { DrawerOptionsTableDbService } from "src/common/db-services/drawer-options.db-service";
import { DrawerSettingsTableDbService } from "src/common/db-services/drawer-settings.db-service";
import { DrawerOptions } from "src/common/entities/drawer-option.entity";
import { CreateDrawerSettingsDto, UpdateDrawerSettingsDto } from "./dto/drawer-settings.dto";
import { DrawerSettings } from "src/common/entities/drawer-settings.entity";
import { DrawerOptionDto, DrawerSettingsResponseDto } from "./types/drawer-settings.dto";

@Injectable()
export class DrawerSettingsService {
  constructor(
    private readonly i18n: I18nIdmsService,
    private drawerOptionsTableDbService: DrawerOptionsTableDbService,
    private drawerSettingsTableDbService: DrawerSettingsTableDbService
  ) {}

  async createDrawerOptions(req, res, body): Promise<any> {
    try {
      const existingOption = await this.drawerOptionsTableDbService.findOne({
        where: { name: body.name },
      });

      if (existingOption) {
        throw new CustomError({ code: 11015, source: "File option" });
      }
      const drawerOptionBind = await new DrawerOptions().bind({
        name: body.name,
        created_by: req?.user?.id,
      });
      const createDrawerOption =
        await this.drawerOptionsTableDbService.save(drawerOptionBind);

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "Drawer option" },
          "en",
          {
            id: createDrawerOption?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createDrawerSettings(
    req,
    res,
    createDrawerSettingsDto: CreateDrawerSettingsDto[]
  ): Promise<any> {
    try {
      const settingsPromises = createDrawerSettingsDto.map(
        async (createDrawerSettingsDto) => {
          const { name, option_ids, ...settingsData } = createDrawerSettingsDto;

          const existingSetting = await this.drawerSettingsTableDbService.findOne(
            {
              where: { name },
            }
          );

          if (existingSetting) {
            throw new CustomError({ code: 11015, source: "Drawer setting" });
          }

          const options = option_ids
            ? await this.drawerOptionsTableDbService.findByIds(option_ids)
            : [];

          const newSettings = new DrawerSettings();
          newSettings.bind({
            ...settingsData,
            name,
            drawer_options: options,
          });

          return newSettings;
        }
      );

      const drawerSettings = await Promise.all(settingsPromises);

      const savedSettings =
        await this.drawerSettingsTableDbService.save(drawerSettings);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "create", source: "Drawer settings" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateDrawerSettings(
    req,
    res,
    updateDrawerSettingsDto: UpdateDrawerSettingsDto[]
  ): Promise<any> {
    try {
      const updatePromises = updateDrawerSettingsDto.map(
        async (updateDrawerSettingsDto) => {
          const { id, name, option_ids, ...updateData } = updateDrawerSettingsDto;

          const existingSettings =
            await this.drawerSettingsTableDbService.findOne({
              where: { id },
            });

          if (!existingSettings) {
            throw new CustomError({ code: 11002, source: "Drawer setting" });
          }

          if (name && name !== existingSettings.name) {
            const duplicateNameSetting =
              await this.drawerSettingsTableDbService.findOne({
                where: { name },
              });

            if (duplicateNameSetting) {
              throw new CustomError({ code: 11015, source: "Drawer setting" });
            }
          }

          const options = option_ids
            ? await this.drawerOptionsTableDbService.findByIds(option_ids)
            : existingSettings.file_options;

          existingSettings.bind({
            ...updateData,
            name,
            drawer_options: options,
          });

          return existingSettings;
        }
      );

      const updatedDrawerSettings = await Promise.all(updatePromises);

      const savedSettings = await this.drawerSettingsTableDbService.save(
        updatedDrawerSettings
      );

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "update", source: "Drawer settings" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllsettings(req, res): Promise<any> {
    try {
      const result = await this.drawerSettingsTableDbService.find({
        relations: ["created_by", "drawer_options"],
      });
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Drawer settings" },
          "en",
          plainToInstance(DrawerSettingsResponseDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllDrawerOptions(req, res): Promise<any> {
    try {
      const result = await this.drawerOptionsTableDbService.findAll();
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Drawer options" },
          "en",
          plainToInstance(DrawerOptionDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
