import { Injectable } from "@nestjs/common";
import { StatusDbService } from "src/common/db-services/status.db-service";
import { FilterMapper } from "src/utility/filter.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationResponse } from "src/utility/search/pagination.response";

@Injectable()
export class StatusService {
  constructor(private readonly statusDbService: StatusDbService,
    private readonly i18n: I18nIdmsService
  ) { }

  async listStatus(req, res) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "name";
      filter_input.is_active = true;
      filter_input.is_deleted = false;
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by"],
      };
      const [data, total] =
        await this.statusDbService.findAndCount(searchFilter);
      const transformedData = data;
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Status" },
            "en",
            PaginationResponse(send_data)
          )
        );
    }
    catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async allStatus(req, res): Promise<any> {
    try {
      const result = await this.statusDbService.find({
        where:{
          is_active:true,
          is_deleted:false
        },
        order:{
          created_at:'asc'
        }
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Status" },
            "en",
            result
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
