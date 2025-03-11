import { Injectable } from "@nestjs/common";
import { CreateAutomaskDto } from "./dto/create-automask.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { AutomaskTableDbService } from "src/common/db-services/automask.db-service";
import { AutomaskTable } from "src/common/entities/automask.entity";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { In } from "typeorm";

@Injectable()
export class AutomaskService {
  constructor(
    private readonly automaskTableDbService: AutomaskTableDbService,
    private readonly i18n: I18nIdmsService
  ) {}



  async createData(req, res, body: CreateAutomaskDto[]) {
    try {
        const recordsToSave: any = [];

        for (const dataItem of body) {
            const validate = await this.automaskTableDbService.findOne({
                where: { data: dataItem.data },
            });

            if (validate) {
                // If data exists and is deleted, update it
                if (validate.is_deleted === true) {
                    recordsToSave.push(
                        new AutomaskTable().bind({
                            ...validate,
                            is_deleted: false,
                            is_active: dataItem.is_active,
                            updated_at: new Date(),
                            updated_by: req?.user?.id,
                        })
                    );
                }
            } else {
                // If data does not exist, insert new record
                recordsToSave.push(
                    new AutomaskTable().bind({
                        data: dataItem.data,
                        is_active: dataItem.is_active,
                        created_by: req?.user?.id,
                        created_at: new Date(),
                    })
                );
            }
        }

        if (recordsToSave.length > 0) {
            await this.automaskTableDbService.save(recordsToSave);
        }

        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "create", source: "Auto-Mask Rule" },
              "en"
            )
        );
    } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
}

  
  async listData(req, res, param: SearchInputDto) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "data";
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
      };
      const [data, total] =
        await this.automaskTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Auto-Mask Rule" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async activeListData(req, res) {
    try {
      const searchFilter: any = {
        where: {
          is_active: true,
          is_deleted: false
        },
      };
      const [data, total] =
        await this.automaskTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Auto-Mask Rule" },
            "en",
            send_data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteData(req, res): Promise<any> {
    try {
      const deleteId = req?.body.ids;
      if (deleteId && deleteId.length === 0) {
        throw new CustomError({ code: 11002, source: "Auto-Mask Rule" });
      }
      const validate = await this.automaskTableDbService.find({
        where: {
          id: In(deleteId),
        },
      });

      if (validate.length !== deleteId.length) {
        throw new CustomError({ code: 11002, source: "Auto-Mask Rule" });
      }

      const updatedData = validate.map((record: AutomaskTable) => ({
        ...record,
        is_deleted: true,
        is_active: false,
        deleted_at: new Date(),
        deleted_by: req?.user?.id,
      }));

      await this.automaskTableDbService.save(updatedData);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "deleted", source: "Auto-Mask Rule" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateData(req, res): Promise<any> {
    try {
      const ids = req?.body.ids;
      const is_active = req?.body?.is_active;
      if (ids && ids.length === 0) {
        throw new CustomError({ code: 11002, source: "Auto-Mask Rule" });
      }
      const validate = await this.automaskTableDbService.find({
        where: {
          id: In(ids),
        },
      });

      if (validate.length !== ids.length) {
        throw new CustomError({ code: 11002, source: "Auto-Mask Rule" });
      }

      const updatedData = validate.map((record: AutomaskTable) => ({
        ...record,
        is_active,
        updated_at: new Date(),
        updated_by: req?.user?.id,
      }));

      await this.automaskTableDbService.save(updatedData);
      const action = is_active ? "activated" : "deActivated";
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: action, source: "Auto-Mask Rule" }, "en")
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

}
