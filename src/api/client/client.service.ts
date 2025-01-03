import {
  Injectable,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { ClientListResponseDto } from "./types/clientResponse.type";
import { ClientDbService } from "src/common/db-services/client.db-service";

@Injectable()
export class ClientService {

  constructor(
    private readonly clientDbService: ClientDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
  ) {}

  async listClients(req,res) {
    try {
      const {query,body}= req
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "client_name";
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order,
        relations: ["created_by"],
      };
      const [data, total] =
        await this.clientDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(ClientListResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            {actions:"retrived",source:"Client"},
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

}
