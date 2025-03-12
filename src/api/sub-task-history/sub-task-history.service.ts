import { Injectable } from '@nestjs/common';
import { PageMarkerDbService } from 'src/common/db-services/page-marker.db-service';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { PageMarker } from 'src/common/entities/page-marker.entity';
import { PaginationResponse } from 'src/utility/search/pagination.response';
import { plainToInstance } from 'class-transformer';
import { OrderMapper } from 'src/utility/search/order.mapper';
import { FilterMapper } from 'src/utility/filter.mapper';
import { PaginationMapper } from 'src/utility/search/pagination.mapper';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { TaskHistoryDbService } from 'src/common/db-services/task-history.db-service';
import { TaskHistory } from 'src/common/entities/task-history.entity';
import { EventEmitter2 } from "@nestjs/event-emitter";
import { SubTaskHistoryDbService } from 'src/common/db-services/sub-task-history.db-service';

@Injectable()
export class SubTaskHistoryService {

    constructor(
        private readonly subTaskHistoryDbService: SubTaskHistoryDbService,
        private readonly i18n: I18nIdmsService,
        private eventEmitter: EventEmitter2
    ) {}

    async create(data: any): Promise<any> {
      // try {
        let taskHistoryDetails = await new TaskHistory().bind({
          ...data,
        });
        return await this.subTaskHistoryDbService.save(taskHistoryDetails);
      // } catch (error) {
        // console.log("can not create task history", error);
      // }
    }

    // async listTaskHistory(req, res, param: SearchInputDto, body) {
    //   try {
    //     const pagination = PaginationMapper(param);
    //     const order = OrderMapper(param);
    //     const filter_input = body?.filter ? { ...body.filter } : {};
    //     filter_input.search_by = "folder_name,claim_number";
  
    //     if (filter_input?.assigned_to) {
    //       filter_input.assigned_to = {
    //         id: filter_input?.assigned_to,
    //       };
    //       delete filter_input.assigned_to;
    //     }
  
    //     if (filter_input?.department) {
    //       filter_input.department = {
    //         id: filter_input?.department,
    //       };
    //       delete filter_input.department;
    //     }
  
    //     const filters = FilterMapper(filter_input, param);
    //     const { skip, take } = pagination;
    //     const searchFilter: any = {
    //       where:
    //         filter_input.temp_id ? [
    //         { folder: filter_input.folder },
    //         { temp_id: filter_input.temp_id },
    //         { created_by: filter_input.created_by}
    //       ] : filters,
    //       skip,
    //       take,
    //       order,
    //       relations: ["created_by", "folder"],
    //     };
    //     const [data, total] =
    //       await this.taskHistoryDbService.findAndCount(searchFilter);
    //     // const transformedData = plainToInstance(, data, {
    //     //   excludeExtraneousValues: true,
    //     // });
    //     const send_data = { data: data, total, pagination };
    //     return res
    //       .status(200)
    //       .send(
    //         this.i18n.handleSuccess(
    //           { actions: "retrived", source: "Audit" },
    //           "en",
    //           PaginationResponse(send_data)
    //         )
    //       );
    //   } catch (e) {
    //     return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    //   }
    // }

   



  



 
      
}
