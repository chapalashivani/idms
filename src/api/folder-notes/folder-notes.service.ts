import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import {
  CreateFolderNotesDto,
  EditFolderNotesDto,
} from "./dto/folder-notes.dto";
import { FolderNotes } from "src/common/entities/folder-notes.entity";
import { FolderNotesTableDbService } from "src/common/db-services/folder-notes.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { plainToInstance } from "class-transformer";
import { FolderNotesListResponseDto } from "./types/folder-notes.type";
import { In } from "typeorm";
import { AuditType } from "src/common/entities/audit.entity";
import { FolderDbService } from "src/common/db-services/folder.db-service";

@Injectable()
export class FolderNotesService {
  constructor(
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService,
    private readonly folderNotesTableDbService: FolderNotesTableDbService,
    private readonly folderDbService: FolderDbService
  ) {}

  async create(
    req,
    res,
    createFolderNotesDto: CreateFolderNotesDto
  ): Promise<any> {
    try {
      const folder = await this.folderDbService.findOne({
        where: { id: createFolderNotesDto.folder },
      });
      const folderNotesBind = await new FolderNotes().bind({
        ...createFolderNotesDto,
        created_by: req?.user?.id,
      });
      const createFolderNotes =
        await this.folderNotesTableDbService.save(folderNotesBind);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "folder_note_created",
            folder_name:folder?.folder_name
          }, "en"
        )
  
        const auditContent = {
          message: audit_message["message"],
          color_code: audit_message["code"],
        };
      // const action = `<b>Folder note created</b> for <b>${folder?.folder_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: auditContent.message,
        created_by: req?.user?.id,
        audit_type: AuditType.FOLDER,
        folder: createFolderNotesDto.folder,
        file_number:folder?.file_number,
        folder_name: folder?.folder_name,
        code:auditContent.color_code
      });

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "Folder note" },
          "en",
          {
            id: createFolderNotes?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async edit(req, res, editFolderNotesDto: EditFolderNotesDto): Promise<any> {
    try {
      const folder = await this.folderDbService.findOne({ where: {id: editFolderNotesDto.folder} });
      const findFolderNotes = await this.folderNotesTableDbService.findOne({
        where: { id: req?.params.id, is_active: true },
      });
      if (!findFolderNotes) {
        throw new CustomError({ code: 11002, source: "Folder note" });
      }
      let folderNotesBind = await new FolderNotes().bind({
        ...editFolderNotesDto,
        id: req?.params.id,
        created_by: req?.user?.id,
      });
      const updateFolderNote =
        await this.folderNotesTableDbService.save(folderNotesBind);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "folder_note_updated",
            folder_name:folder?.folder_name
          }, "en"
        )
  
        const auditContent = {
          message: audit_message["message"],
          color_code: audit_message["code"],
        };
      // const action = `<b>Folder note edited</b> in <b>${folder?.folder_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: auditContent.message,
        created_by: req?.user?.id,
        audit_type: AuditType.FOLDER,
        folder: editFolderNotesDto.folder,
        file_number:folder?.file_number,
        folder_name: folder?.folder_name,
        code:auditContent.color_code
      });
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "update", source: "Folder note" },
          "en",
          {
            id: updateFolderNote?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listFolderNotes(req, res, param: SearchInputDto, body): Promise<any> {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      if (filter_input?.folderIds) {
        filter_input.folder = {
          id: In(filter_input?.folderIds),
        };
        delete filter_input.folderIds;
      }
      filter_input.is_active = true;
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "folder", "department"],
      };
      const [data, total] =
        await this.folderNotesTableDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(
        FolderNotesListResponseDto,
        data,
        {
          excludeExtraneousValues: true,
        }
      );
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder notes" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getFolderNotes(req, res): Promise<any> {
    try {
      const findFolderNotes = await this.folderNotesTableDbService.findOne({
        where: { id: req?.params.id, is_active: true },
        relations: ["created_by", "department"],
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder note" },
            "en",
            plainToInstance(FolderNotesListResponseDto, findFolderNotes)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteFolderNotes(req, res): Promise<any> {
    try {
      const folderNoteId = req?.params.id;
      const findFolderNotes = await this.folderNotesTableDbService.findOne({
        where: { id: folderNoteId },
        relations: ["folder"]
      });

      if (!findFolderNotes) {
        throw new CustomError({ code: 11002, source: "Folder note" });
      }

      const deletedFolderNote = await this.folderNotesTableDbService.save(
        new FolderNotes().bind({
          ...findFolderNotes,
          is_deleted: true,
          is_active: false,
          deleted_at: new Date(),
          deleted_by: req?.user?.id,
        })
      );
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "folder_note_deleted",
          folder_name:findFolderNotes?.folder.folder_name
        }, "en"
      )

      const auditContent = {
        message: audit_message["message"],
        color_code: audit_message["code"],
      };
      // const action = `<b>Folder note deleted</b> in <b>${findFolderNotes?.folder.folder_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: auditContent.message,
        created_by: req?.user?.id,
        audit_type: AuditType.FOLDER,
        folder: req?.params.id,
        file_number:findFolderNotes?.folder?.file_number,
        folder_name: findFolderNotes?.folder?.folder_name,
        code:auditContent.color_code
      });
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "deleted", source: "Folder note" },
          "en",
          {
            id: deletedFolderNote?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
