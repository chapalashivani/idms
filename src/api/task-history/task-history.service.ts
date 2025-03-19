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
import { TaskTableDbService } from 'src/common/db-services/task.db-service';
import { TaskHistory } from 'src/common/entities/task-history.entity';
import { EventEmitter2 } from "@nestjs/event-emitter";

@Injectable()
export class TaskHistoryService {
    constructor(
        private readonly taskHistoryDbService: TaskHistoryDbService,
        private readonly i18n: I18nIdmsService,
        private eventEmitter: EventEmitter2,
        private readonly taskTableDbService: TaskTableDbService
        
    ) {}

    async create(data: any): Promise<any> {
      try { 
        const history= new TaskHistory().bind({
          ...data,
        })
      return await this.taskHistoryDbService.save(history);
      }
       catch (error) {
          console.log("can not create task history", error);
        }
    }

    async createMultiple(data: any): Promise<any> {
      try {
        return await this.taskHistoryDbService.saveMultiple(data);
      } catch (error) {
        console.log("can not create task history", error);
      }
    }

    async getTaskHistoryByTaskId(req,res,param: SearchInputDto, body){
      try{
        const pagination = PaginationMapper(param);
        const order = OrderMapper(param);
        const filter_input = body?.filter ? { ...body.filter } : {};
        const filters = FilterMapper(filter_input, param);
        const { skip, take } = pagination;
        const searchFilter: any = {
          where: {
            task: { id: req.params.id },
            ...filters,
          },
          skip,
          take,
          order,
          relations: ["assigned_to"],
        };
        const [data, total] =
          await this.taskHistoryDbService.findAndCount(searchFilter);
        const send_data = { data: data, total, pagination };
        return res
            .status(200)
            .send(
              this.i18n.handleSuccess(
                { actions: "TaskRetrieved", source: "Task History" },
                "en",
                PaginationResponse(send_data)
              )
            );
      }
      catch(e){
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
   }

    async listTaskHistory(req, res, param: SearchInputDto, body) {
      try {
        const pagination = PaginationMapper(param);
        const order = OrderMapper(param);
        const filter_input = body?.filter ? { ...body.filter } : {};
  
        const filters = FilterMapper(filter_input, param);
        const { skip, take } = pagination;
        const searchFilter: any = {
          where:
          filters,
          skip,
          take,
          order,
          relations: ["assigned_to", "task"],
        };
        const [data, total] =
          await this.taskHistoryDbService.findAndCount(searchFilter);
        const send_data = { data: data, total, pagination };
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "retrived", source: "Task History" },
              "en",
              PaginationResponse(send_data)
            )
          );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
      
    }

    async getAllTaskHistoryList(req, res, param: SearchInputDto) {
      try {
        const { query, body } = req;
        const pagination = PaginationMapper(query);
        const order = OrderMapper(query);
        const filter_input = body?.filter ? { ...body.filter } : {};
        filter_input.is_deleted = false;
       
        const filters = FilterMapper(filter_input, param);
        const { skip, take } = pagination;
        
        const searchFilter: any = {
          where: filters,
          skip,
          take,
          order,
        relations: [  "task_history", "assigned_to", ]
        };
        
        const [data, total] = await this.taskTableDbService.findAndCount(searchFilter);
        const send_data = { data: data, total, pagination };
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "retrived", source: "Tasks" },
              "en",
              PaginationResponse(send_data)
            )
          );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
  }

    async getTaskHistoryInfo(req, res) {
      try {
        const taskHistory = await this.taskHistoryDbService.findOne({
          where: { id: req.param.id },
          relations: ["task",  "assigned_to"],
        });
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "retrived", source: "Task History" },
              "en",
              taskHistory
            )
          );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    } 

      
}
