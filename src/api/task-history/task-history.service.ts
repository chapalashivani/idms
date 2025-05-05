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
import { Between } from 'typeorm';
import { endOfDay, startOfDay } from 'date-fns';
import { generatePDF } from 'src/utility/pdfGenerator';
import { xlsxExport } from 'src/utility/xlsx.report';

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
        console.log("history",history);
        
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
        filter_input.search_by = "file_number"

        //Date Filter
        if (filter_input?.date_initiated) {
          filter_input.date_initiated = Between(startOfDay(new Date(filter_input?.date_initiated)), endOfDay(new Date(filter_input?.date_initiated)))
        }
        
        //Due date
        if (filter_input?.due_date) {
          filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
        }
        
        //department
      if (filter_input.department) {
        filter_input.department = filter_input.department;
      }

      //asssigned to
      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }

      if (filter_input.document_name) {
        filter_input.document_name = filter_input.document_name;
      }
      
      if (filter_input.folder_name) {
        filter_input.folder_name = filter_input.folder_name;
      }
        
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
          relations: ["assigned_to","task","folder","folder.parent","step","created_by"],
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
        filter_input.is_latest = true;
        filter_input.search_by = "file_number"
        //Date Filter
        if (filter_input?.date_initiated) {
          filter_input.date_initiated = Between(startOfDay(new Date(filter_input?.date_initiated)), endOfDay(new Date(filter_input?.date_initiated)))
        }
        
        //Due date
        if (filter_input?.due_date) {
          filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
        }
        
        //department
      if (filter_input.department) {
        filter_input.department = filter_input.department;
      }
       
      if (filter_input.document_name) {
        filter_input.document_name = filter_input.document_name;
      }
      if (filter_input.folder_name) {
        filter_input.folder_name = filter_input.folder_name;
      }

      //asssigned to
      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }
  
        const filters = FilterMapper(filter_input, param);
        const { skip, take } = pagination;
        const searchFilter: any = {
          where:
          filters,
          skip,
          take,
          order,
          relations: ["assigned_to", "task","folder","folder.parent", "step","created_by"
          ],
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

  //   async getAllTaskHistoryList(req, res, param: SearchInputDto) {
  //     try {
  //       const { query, body } = req;
  //       const pagination = PaginationMapper(query);
  //       const order = OrderMapper(query);
  //       const filter_input = body?.filter ? { ...body.filter } : {};
  //       filter_input.is_deleted = false;
  //       //Date Filter
  //       if (filter_input?.date_initiated) {
  //         filter_input.date_initiated = Between(startOfDay(new Date(filter_input?.date_initiated)), endOfDay(new Date(filter_input?.date_initiated)))
  //       }
        
  //       //Due date
  //       if (filter_input?.due_date) {
  //         filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
  //       }
        
  //       //department
  //     if (filter_input.department) {
  //       filter_input.department = filter_input.department;
  //     }
       
  //     if (filter_input.document_name) {
  //       filter_input.document_name = filter_input.document_name;
  //     }

  //     if (filter_input.folder_name) {
  //       filter_input.folder_name = filter_input.folder_name;
  //     }

  //     //asssigned to
  //     if (filter_input.assigned_to) {
  //       filter_input["assigned_to"] = {
  //         id: filter_input.assigned_to,
  //       };
  //     }
       
  //       const filters = FilterMapper(filter_input, param);
  //       const { skip, take } = pagination;
        
  //       const searchFilter: any = {
  //         where: filters,
  //         skip,
  //         take,
  //         order,
  //       relations: [  "task_history", "assigned_to", ]
  //       };
        
  //       const [data, total] = await this.taskTableDbService.findAndCount(searchFilter);
  //       const send_data = { data: data, total, pagination };
  //       return res
  //         .status(200)
  //         .send(
  //           this.i18n.handleSuccess(
  //             { actions: "retrived", source: "Tasks" },
  //             "en",
  //             PaginationResponse(send_data)
  //           )
  //         );
  //     } catch (e) {
  //       return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  //     }
  // }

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

  async exportTaskHistory(
    res,
    req,
    param,
    body
  ): Promise<{ stream: any; filename: string; format: string }> {
    try {
      const user = req?.user;
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      const headers = body?.headers
      filter_input.is_latest = true;
      filter_input.search_by = "file_number"

      if (filter_input?.date_initiated) {
        filter_input.date_initiated = Between(startOfDay(new Date(filter_input?.date_initiated)), endOfDay(new Date(filter_input?.date_initiated)))
      }

      //Due date
      if (filter_input?.due_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
      }

      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }

      const filters = FilterMapper(filter_input, param);
      const searchFilter: any = {
        where: filters,
        order,
        relations: ["assigned_to", "task","folder","folder.parent", "step"],
      };

      const data = await this.taskHistoryDbService.find(searchFilter);
      if (!data || data.length === 0) {
        throw new Error("No tasks found");
      }

      const formatDate = (date: any) => {
        if (!date) return "-";
        return new Date(date)
          .toLocaleString("en-US", {
            timeZone: user?.time_zone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
          .replace(",", "")
          .replace(/(\d{2})\/(\d{2})\/(\d{4})/, "$1-$2-$3");
      };

      const formatType = body.format?.toLowerCase() || "csv";
      const currentDate = new Date().toISOString().split("T")[0];

      const title = "Task History Report";

      const columns = headers.map(header => header.name);
      const rows = data.map(record =>
        headers.map(header =>
          (header.fieldname === "date_initiated" || header.fieldname === "due_date" || header.fieldname === "document_date_captured" || header.fieldname === "modified_date" || header.fieldname === "created_at" || header.fieldname === "updated_at" )
            ? formatDate(record?.[header.fieldname]) || "-"
            : record?.[header.fieldname] || "-"
        )
      );
      if (formatType === "pdf") {
        const pdfResult = await generatePDF(
          "task-history-report",
          title,
          columns,
          rows
        );
        return {
          stream: Buffer.from(pdfResult),
          filename: `task_list_${currentDate}.pdf`,
          format: "pdf",
        };
      } else {
        const filename = `task_list_${currentDate}.xlsx`;
        const csvBuffer = await xlsxExport(rows, columns, "Task History Report");
        return { stream: Buffer.from(csvBuffer), filename, format: "xlsx" };
      }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
      
}
