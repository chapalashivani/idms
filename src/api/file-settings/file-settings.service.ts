import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { FileOptionsTableDbService } from "src/common/db-services/file-options.db-service";
import { FileOptions } from "src/common/entities/file-options.entity";
import {
  FileOptionDto,
  FileSettingsResponseDto,
} from "./types/file-settings.dto";


@Injectable()
export class FileSettingsService {
  constructor(
    private readonly i18n: I18nIdmsService,
    private fileOptionsTableDbService: FileOptionsTableDbService,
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

    async selectFileOptions(req,res):Promise<any>{
      let user = req?.user;
        try {
          
          let body = req?.body;
          //To remove selected items
          await this.fileOptionsTableDbService.unSelectAll()
          let bindedData = await body?.option_ids.map(option=>{
            return new FileOptions().bind({
              id:option,
              is_selected:true,
              updated_by:user?.id
            })
          })
    
          const updatedFileTreeSettings = await Promise.all(bindedData);
    
          const savedSettings = await this.fileOptionsTableDbService.saveMultiple(updatedFileTreeSettings);
    
          return res
            .status(200)
            .send(
              this.i18n.handleSuccess(
                { actions: "update", source: "File Option settings" },
                "en"
              )
            );
        }
        catch (e) {
          return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

}
