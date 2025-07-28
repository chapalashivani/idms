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
import { formatDate, formatDueDate } from 'src/utility/constants.utils';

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
        filter_input.search_by = "step.step_name,created_by.account_name,task_master.task_description,assigned_to.account_name"

        //Date Filter
        if (filter_input.captured_date_from && filter_input.captured_date_to) {
        filter_input.document_date_captured = Between(
          startOfDay(new Date(filter_input.captured_date_from)),
          endOfDay(new Date(filter_input.captured_date_to))
        );

        delete filter_input.captured_date_from;
        delete filter_input.captured_date_to;
      }

      if (filter_input.initiated_date_from && filter_input.initiated_date_to) {
        filter_input.date_initiated = Between(
          startOfDay(new Date(filter_input.initiated_date_from)),
          endOfDay(new Date(filter_input.initiated_date_to))
        );

        delete filter_input.initiated_date_from;
        delete filter_input.initiated_date_to;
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

       //status filter
       if (filter_input.status) {
        filter_input["status"] = {
          id: filter_input.status,
        };
      }

      if (filter_input.document_name) {
        filter_input.document_name = filter_input.document_name;
      }
      
      if (filter_input.folder_name) {
        filter_input.folder_name = filter_input.folder_name;
      }

      if (filter_input.task) {
        filter_input.task = {
          id: filter_input.task,
        };
      }
        
        const filters = FilterMapper(filter_input, param);
        const { skip, take } = pagination;
        const searchFilter: any = {
          where:filters,
          skip,
          take,
          order,
          relations: ["assigned_to","task","folder","folder.parent","step","created_by","task_master","status"],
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
        filter_input.search_by = "file_number,task_master.task_name,step.step_name,task_master.task_description,assigned_to.account_name,created_by.account_name,task.task_id"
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
      //status filter
      if (filter_input.status) {
        filter_input["status"] = {
          id: filter_input.status,
        };
      }

      if (filter_input.captured_date_from && filter_input.captured_date_to) {
        filter_input.document_date_captured = Between(
          startOfDay(new Date(filter_input.captured_date_from)),
          endOfDay(new Date(filter_input.captured_date_to))
        );

        delete filter_input.captured_date_from;
        delete filter_input.captured_date_to;
      }

      if (filter_input.initiated_date_from && filter_input.initiated_date_to) {
        filter_input.date_initiated = Between(
          startOfDay(new Date(filter_input.initiated_date_from)),
          endOfDay(new Date(filter_input.initiated_date_to))
        );

        delete filter_input.initiated_date_from;
        delete filter_input.initiated_date_to;
      }
  
        const filters = FilterMapper(filter_input, param);
        const { skip, take } = pagination;
        const searchFilter: any = {
          where:
          filters,
          skip,
          take,
          order,
          relations: ["assigned_to", "task","folder","folder.parent", "step","created_by", "task_master","status"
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
  ): Promise<{ stream: any; filename: string}> {
    try {
      const user = req?.user;
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      const headers = body?.headers
      // filter_input.is_latest = true;
      filter_input.search_by = "file_number,task_master.task_name,step.step_name,task_master.task_description,assigned_to.account_name,created_by.account_name"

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

      if (filter_input.captured_date_from && filter_input.captured_date_to) {
        filter_input.document_date_captured = Between(
          startOfDay(new Date(filter_input.captured_date_from)),
          endOfDay(new Date(filter_input.captured_date_to))
        );

        delete filter_input.captured_date_from;
        delete filter_input.captured_date_to;
      }

      if (filter_input.initiated_date_from && filter_input.initiated_date_to) {
        filter_input.date_initiated = Between(
          startOfDay(new Date(filter_input.initiated_date_from)),
          endOfDay(new Date(filter_input.initiated_date_to))
        );

        delete filter_input.initiated_date_from;
        delete filter_input.initiated_date_to;
      }

      if (filter_input.department) {
        filter_input.department = filter_input.department;
      }

      if (filter_input.task) {
        filter_input.task = {
          id: filter_input.task,
        };
        // filter_input.is_latest = false;
      }else {
        filter_input.is_latest = true;
      }

      const filters = FilterMapper(filter_input, param);
      console.log(filters)
      const searchFilter: any = {
        where: filters,
        order,
        relations: ["assigned_to", "task","folder","folder.parent", "step","step.department", "task.file_type", "task_master","created_by","status"],
      };

      const data = await this.taskHistoryDbService.find(searchFilter);
      if (!data || data.length === 0) {
      throw new Error("No tasks found");
      }

    
      const currentDate = new Date().toISOString().split("T")[0];

      const title = "Task History Report";

      const allHeaders = body?.headers || [];
      let exportHeaders = allHeaders;

      const FIXED_PDF_HEADERS = [
          { name: "Task ID", fieldname: "task.task_id" },
          { name: "Task Name", fieldname: "task_master.task_name" },
          { name: "Assigned To", fieldname: "assigned_to.account_name" },
          { name: "Document Captured Date", fieldname: "document_date_captured" },
          { name: "Document Type", fieldname: "folder.folder_properties.document_type" },
          { name: "File Number", fieldname: "file_number" },
          { name: "Task Description", fieldname: "task_master.task_description" },
          { name: "Step", fieldname: "step.step_name" },
          { name: "Created By", fieldname: "created_by.account_name" },
      ];

      const INDIVIDUAL_TH_HEADERS = [
        { name: "Assigned To", fieldname: "assigned_to.account_name" },
        { name: "Date Available", fieldname: "date_initiated" },
        { name: "Date Captured", fieldname: "document_date_captured" },
        { name: "Document Name", fieldname: "folder.display_folder_name" },
        { name: "Operation", fieldname: "operation" },
        { name: "Operation By User", fieldname: "created_by.account_name" },
        { name: "Operation Time", fieldname: "created_at" },
        { name: "Priority", fieldname: "priority" },
    ];

      if (body.format === "pdf" && allHeaders.length > 9) {
        if (body?.filter?.task) {
          exportHeaders = INDIVIDUAL_TH_HEADERS;
      } else if (allHeaders.length > 9) {
          exportHeaders = FIXED_PDF_HEADERS;
      }
      }

      const columns = exportHeaders.map(header => header.name);

      const getNestedValue = (obj: any, path: string): any => {
          return path.split('.').reduce((acc, part) => acc?.[part], obj);
      };

      const rows = data.map(record =>
          exportHeaders.map(header => {
              const value = getNestedValue(record, header.fieldname);
              if (header.fieldname === 'due_date') {
                return formatDueDate(value, user); 
              }
              return (
                  ['date_initiated', 'document_date_captured', 'modified_date', 'created_at', 'updated_at'].includes(header.fieldname)
                      ? formatDate(value,user)
                      : value ?? '-'
              );
          })
      );
      const unixTime = Math.floor(new Date().getTime() / 1000);
        // const filename = `task_list_${currentDate}_${unixTime}.xlsx`;
        // const csvBuffer = await xlsxExport(rows, columns, "Task History Report");
        // return { stream: Buffer.from(csvBuffer), filename };
          if (body.format === "csv") {
            const filename = `task_history_${currentDate}_${unixTime}.xlsx`;

            const csvBuffer = await xlsxExport(rows, columns, "Task history");
            res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
            res.setHeader("Content-Type", "text/csv");
            return res.send(Buffer.from(csvBuffer));
          } else if (body.format === "pdf") {
            const filename = `task_history_${currentDate}_${unixTime}.pdf`;
            const pdfResult = await generatePDF(
              "task-history-report",
              "Task history",
              columns,
              rows,
              "A4"
            );
            res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
            res.setHeader("Content-Type", "application/pdf");
            return res.send(Buffer.from(pdfResult));
          }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
      
}
