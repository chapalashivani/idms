import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { LossDbService } from "src/common/db-services/loss-type.db-service";
import { LossType } from "src/common/entities/loss-type.entity";
import { Department } from "src/common/entities/department.entity";
import { FolderType } from "src/common/entities/folder-type.entity";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToInstance } from "class-transformer";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { LossTypeResponseDTO } from "./types/loss-type.types";

@Injectable()
export class LossTypeService {
  constructor(
    private readonly lossDbService: LossDbService,
    private readonly i18n: I18nIdmsService,
    private eventEmitter: EventEmitter2
  ) {}

  async createLossType(req, res): Promise<any> {
    try {
      const body = req.body;
      const lossType = await this.lossDbService.findOne({
        where: {
          name: body.name,
          is_active: true,
        },
      });
      if (lossType) {
        throw new CustomError({ code: 11015, source: "Loss type" });
      }
      const newLossType = await new LossType().bind({
        ...body,
        created_by: req?.user?.id,
        department: new Department().bind({
          id: body.department,
        }),
        folder_type: new FolderType().bind({
          id: body.folder_type,
        }),
      });
      const createdLossType = await this.lossDbService.save(newLossType);
      this.eventEmitter.emit("lossType.created", newLossType);
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "Loss type" },
          "en",
          {
            id: createdLossType?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateLossType(req, res, editLossTypeDto): Promise<any> {
    try {
      const lossType = await this.lossDbService.findOne({
        where: {
          id: req?.params.id,
          is_active: true,
        },
      });
      if (!lossType) {
        throw new CustomError({ code: 11015, source: "Loss type" });
      }
      const updatedLossType = await new LossType().bind({
        id: lossType.id,
        ...editLossTypeDto,
        updated_by: req?.user?.id,
      });
      const updatedLossTypeResult =
        await this.lossDbService.save(updatedLossType);
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "update", source: "Loss type" },
          "en",
          {
            id: updatedLossTypeResult?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getLossType(req, res): Promise<any> {
    try {
      const id = req.params.id;
      const lossType = await this.lossDbService.findOne({
        where: {
          id: id,
          is_active: true,
        },
        relations: ["department", "folder_type", "created_by"],
      });
      // console.log(lossType);
      if (!lossType) {
        throw new CustomError({ code: 11015, source: "Loss type" });
      }
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Loss type" },
          "en",
          plainToInstance(LossTypeResponseDTO, lossType, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
  async listLossTypes(req, res, param: SearchInputDto, body): Promise<any> {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "name,code";
      filter_input.is_active = true;
      filter_input.is_deleted = false;

      if (filter_input.department) {
        filter_input.department = {
          id: filter_input.department,
        };
      }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "department", "folder_type"],
      };
      const [data, total] = await this.lossDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(LossTypeResponseDTO, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Loss type" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteLossType(req, res): Promise<any> {
    try {
      const id = req.params.id;
      const lossType = await this.lossDbService.findOne({
        where: {
          id: id,
          is_active: true,
        },
      });
      if (!lossType) {
        throw new CustomError({ code: 11015, source: "Loss type" });
      }
      const deleteLossType = await this.lossDbService.save(
        new LossType().bind({
          ...lossType,
          deleted_by: req?.user?.id,
          deleted_at: new Date(),
          is_active: false,
          is_deleted: true,
        })
      );
      const deletedLossType = await this.lossDbService.save(deleteLossType);
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "deleted", source: "Loss type" },
          "en",
          {
            id: deletedLossType?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listDepartmentLossType(req, res, body): Promise<any> {
    try {
      const result = await this.lossDbService.find({
        where: { department: { id: body.department }, is_active: true },
        relations: ["created_by", "department", "folder_type"],
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Loss type" },
            "en",
            plainToInstance(LossTypeResponseDTO, result)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
