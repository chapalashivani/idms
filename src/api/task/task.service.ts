import { Injectable } from "@nestjs/common";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { FilterMapper } from "src/utility/filter.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { StatusType, TaskTable } from "src/common/entities/task.entity";
import { FolderDbService } from "src/common/db-services/folder.db-service";
import { Folder } from "src/common/entities/folder.entity";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { CreateTaskDto, UpdateTaskDto } from "./dto/task.dto";
import { Between, In, Not } from "typeorm";
import { Account } from "src/common/entities/account.entity";
import { StepsTableDbService } from "src/common/db-services/steps.db-service";
import { StepsTable } from "src/common/entities/steps.entity";
import { endOfDay, startOfDay } from "date-fns";
import { TaskHistoryService } from "../task-history/task-history.service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { TaskHistoryDbService } from "src/common/db-services/task-history.db-service";
import { Operation, TaskHistory } from "src/common/entities/task-history.entity";
import { AuditType } from "src/common/entities/audit.entity";
import { xlsxExport } from "src/utility/xlsx.report";
import { generatePDF } from "src/utility/pdfGenerator";

@Injectable()
export class TaskService {
  constructor(
    private readonly taskTableDbService: TaskTableDbService,
    private readonly i18n: I18nIdmsService,
    private readonly folderDbService: FolderDbService,
    private readonly accountDbService: AccountDbService,
    private readonly stepDbService: StepsTableDbService,
    private readonly taskHistoryService: TaskHistoryService,
    private eventEmitter: EventEmitter2,
    private readonly taskHistoryDbService:TaskHistoryDbService

  ) {}

    async createManualTask(req, res, body: CreateTaskDto) {
      const user = req?.user;
      try {
        if(body?.root_id){
          const rootFolder=this.folderDbService.find({ where: { id: body?.root_id, is_active: true, is_deleted: false,is_root:true }})
          if(rootFolder){
            throw new CustomError({ code: 11002, source: "Root Folder" });
          }
        }
        const folder = await this.folderDbService.findOne({
          where: { id: body?.folder, is_active: true, is_deleted: false },relations:["department","folder_type","parent","parent.folder_type"]
        });
        const rootFolder=await this.folderDbService.findOne({
          where: { claim_number: folder.claim_number, is_active: true, is_deleted: false,is_root:true },relations:["folder_type"]
        });
        if (!folder) {
          throw new CustomError({ code: 11002, source: "Document" });
        }

        const assigned_user = await this.accountDbService.findOne({
          where: { id: body?.assigned_to, is_active: true, is_deleted: false },
        });
        if (!assigned_user) {
          throw new CustomError({ code: 11002, source: "Assigned User" });
        }

        const step = await this.stepDbService.findOne({
          where: { id: body?.step, is_active: true, is_deleted: false },relations:["department"],
        });
        if (!step) {
          throw new CustomError({ code: 11002, source: "Step" });
        }

        const taskBind = new TaskTable().bind({
          ...body,
          step: new StepsTable().bind({id: step.id}),
          user: new Account().bind({id:user?.id }),
          assigned_to: assigned_user ? new Account().bind({id: assigned_user.id}): null,
          folder: new Folder().bind({ id: folder.id }),
          created_by: req?.user?.id,
        });

        const createTask = await this.taskTableDbService.save(taskBind);

        const action = `<b>Task created: ${createTask?.task_id}</b> for <b>${folder?.folder_name}</b>`;
        this.eventEmitter.emit("event.data.audit", {
          action: action,
          created_by: req?.user?.id,
          audit_type: AuditType.TASK,
          folder: folder?.id,
          claim_name: folder?.claim_number,
          folder_name: folder?.folder_name,
        });

        const taskHistoryDetails={
          assigned_to:createTask.assigned_to,
          date_initiated:createTask.created_at,
          task_description:createTask.task_description,
          document_date_captured:folder.created_at,
          document_type:folder.folder_properties?.document_type,
          folder_type:folder.parent?.folder_properties?.folder_type,
          department:step.department.department_name,
          status:createTask.status,
          priority:createTask.priority,
          file_number:createTask.claim_number,
          sub_claim_number:createTask.sub_claim_number,
          modified_date:createTask.updated_at,
          document_name:folder.folder_name,
          folder_name:folder.parent.folder_name,
          task:createTask.id,
          due_date:createTask.due_date,
          is_latest: true,
          step: createTask.step,
          file_name:rootFolder.insured_name,
          file_type:rootFolder.folder_type.name,
          operation:Operation.CREATE,
          folder:folder.id
        }
        const taskHistory=await this.taskHistoryService.create(taskHistoryDetails)
        return res.status(200).send(
          this.i18n.handleSuccess({ actions: "create", source: "Task" }, "en", {
            id: createTask?.id,
          })
        );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

  async getTaskList(req, res, param: SearchInputDto, body: any) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      // filter_input.search_by = "step_name";

      filter_input.search_by = "claim_number,task_name,task_description";
      

      //Date Filter
      if (filter_input?.created_at) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.created_at)), endOfDay(new Date(filter_input?.created_at)))
      }

      //Due date
      if (filter_input?.due_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
      }

      //Department
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }
      
      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }

      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "step", "user", "assigned_to","task_notes","task_history", "department"],
      };
      const [data, total] =
        await this.taskTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getUserTaskList(req, res, param: SearchInputDto, body: any) {
    try {
      const user = req?.user;
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "claim_number,task_name,task_description";
      
      filter_input.assigned_to = { id: user?.id }
      //Date Filter
      if (filter_input?.created_at) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.created_at)), endOfDay(new Date(filter_input?.created_at)))
      }

      //Due date
      if (filter_input?.due_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
      }

      //Department
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.status) {
        filter_input["status"] = {
          id: filter_input.status,
        };
      }

      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }
      
      if (filter_input.folder) {
        filter_input["folder"] = {
          id: filter_input.folder,
        };
      }     

      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "step", "user", "assigned_to","task_notes","task_history","department","status",'division'],
      };
      const [data, total] =
        await this.taskTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async exportAllTask(
    res,
    req,
    param,
    body
  ): Promise<{ stream: any; filename: string; format: string }> {
    try {
      const user = req?.user;
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;

      if (filter_input.folder) {
        filter_input["folder"] = { id: filter_input.folder };
      }

      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }

      if (filter_input?.created_at) {
        filter_input.created_at = Between(
          startOfDay(new Date(filter_input?.created_at)),
          endOfDay(new Date(filter_input?.created_at))
        );
      }

      if (filter_input?.due_date) {
        filter_input.due_date = Between(
          startOfDay(new Date(filter_input?.due_date)),
          endOfDay(new Date(filter_input?.due_date))
        );
      }

      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }

      const filters = FilterMapper(filter_input, param);
      const searchFilter: any = {
        where: filters,
        order,
        relations: ["folder", "step", "user", "assigned_to", "task_notes","created_by","department",],
      };

      const data = await this.taskTableDbService.find(searchFilter);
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

      if (formatType === "pdf") {
        const title = "Task List";
        const columns = [
          "File Number",
          "Date Initiated",
          "From User",
          "Assigned To",
          "Task Name",
          "File Name",
          "Task Description",
          "Flow",
          "Step",
          "Due Date"
        ];
        

        const rows = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by?.user_name,
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.folder.display_folder_name,
          record?.task_description || "-",
          record?.department?.department_name || "-",
          record?.step?.step_name || "-",
          formatDate(record?.due_date),
          // formatDate(record?.completed_date),
        ]);
        const pdfResult = await generatePDF(
          "task-report",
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
        const headerRow = [
          "File Number",
          "Date Initiated",
          "From User",
          "Assigned To",
          "Task Name",
          "File Name",
          "Task Description",
          "Flow",
          "Step",
          "Due Date"
        ];

        const taskData = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by.user_name,
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.folder.display_folder_name,
          record?.task_description || "-",
          record?.department?.department_name || "-",
          record?.step?.step_name || "-",
          formatDate(record?.due_date),
        ]);

        const filename = `task_list_${currentDate}.xlsx`;
        const csvBuffer = await xlsxExport(taskData, headerRow, "Task List");
        return { stream: Buffer.from(csvBuffer), filename, format: "xlsx" };
      }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async exportAllTaskPageWise(
    res,
    req,
    param,
    body
  ): Promise<{ stream: any; filename: string; format: string }> {
    try {
      const user = req?.user;
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
 
      if (filter_input.folder) {
        filter_input["folder"] = { id: filter_input.folder };
      }
 
      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }
 
      if (filter_input?.created_at) {
        filter_input.created_at = Between(
          startOfDay(new Date(filter_input?.created_at)),
          endOfDay(new Date(filter_input?.created_at))
        );
      }
 
      if (filter_input?.due_date) {
        filter_input.due_date = Between(
          startOfDay(new Date(filter_input?.due_date)),
          endOfDay(new Date(filter_input?.due_date))
        );
      }
 
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }
 
      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }
 
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        order,
        skip,
        take,
        relations: ["folder", "step", "user", "assigned_to", "task_notes","status","department","created_by"],
      };
 
      const data = await this.taskTableDbService.find(searchFilter);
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
 
      if (formatType === "pdf") {
        const title = "Task List";
        const columns = [
          "File Number",
          "Date Initiated",
          "From User",
          "Assigned To",
          "Task Name",
          "File Name",
          "Task Description",
          "Flow",
          "Step",
          "Due Date"
        ];
        
        const rows = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by.user_name,
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.folder.display_folder_name,
          record?.task_description || "-",
          record?.department?.department_name || "-",
          record?.step?.step_name || "-",
          formatDate(record?.due_date),
          // formatDate(record?.completed_date),
        ]);
        
        const pdfResult = await generatePDF(
          "task-report",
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
        const headerRow = [
          "File Number",
          "Date Initiated",
          "From User",
          "Assigned To",
          "Task Name",
          "Task Description",
          "Flow",
          "Step",
          "Due Date",
        ];
 
        const taskData = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by.user_name,
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.task_description || "-",
          record?.step.step_name || "-",
          record?.department.department_name || "-",
          formatDate(record?.due_date),
          // formatDate(record?.completed_date),
        ]);
 
        const filename = `task_list_${currentDate}.xlsx`;
        const csvBuffer = await xlsxExport(taskData, headerRow, "Task List");
        return { stream: Buffer.from(csvBuffer), filename, format: "xlsx" };
      }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async exportMyTask(
    res,
    req,
    param,
    body
  ): Promise<{ stream: any; filename: string; format: string }> {
    // try {
      const user = req?.user;
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.assigned_to = { id: user?.id }

      if (filter_input.folder) {
        filter_input["folder"] = { id: filter_input.folder };
      }

      if (filter_input?.created_at) {
        filter_input.created_at = Between(
          startOfDay(new Date(filter_input?.created_at)),
          endOfDay(new Date(filter_input?.created_at))
        );
      }

      if (filter_input?.due_date) {
        filter_input.due_date = Between(
          startOfDay(new Date(filter_input?.due_date)),
          endOfDay(new Date(filter_input?.due_date))
        );
      }

      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }

      const filters = FilterMapper(filter_input, param);
      const searchFilter: any = {
        where: filters,
        order,
        relations: ["folder", "step", "user", "assigned_to", "task_notes","department","created_by"],
      };

      const data = await this.taskTableDbService.find(searchFilter);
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

      if (formatType === "pdf") {
        const title = "Task List";
        const columns = [
          "File Number",
          "Date Initiated",
          "From User",
          "Task Description",
          "Assigned To",
          "Task Name",
          "File Name",
          "Flow",
          "Step",
          "Due Date"
        ];
        

        const rows = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by.user_name,
          record?.task_description || "-",
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.folder.display_folder_name,
          record?.department?.department_name || "-",
          record?.step?.step_name || "-",
          formatDate(record?.due_date),
          // formatDate(record?.completed_date),
        ]);

        const pdfResult = await generatePDF(
          "task-report",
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
        const headerRow = [
          "File Number",
          "Date Initiated",
          "From User",
          "Task Description",
          "Assigned To",
          "Task Name",
          "File Name",
          "Flow",
          "Step",
          "Due Date"
        ];

        const taskData = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by.user_name,
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.folder?.display_folder_name|| "-",
          record?.task_description || "-",
          record?.department?.department_name || "-",
          record?.step?.step_name || "-",
          formatDate(record?.due_date),
          // formatDate(record?.completed_date),
        ]);

        const filename = `task_list_${currentDate}.xlsx`;
        const csvBuffer = await xlsxExport(taskData, headerRow, "My Task List");
        return { stream: Buffer.from(csvBuffer), filename, format: "xlsx" };
      }
    // } catch (e) {
    //   return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    // }
  }

  async exportMyTaskPageWise(
    res,
    req,
    param,
    body
  ): Promise<{ stream: any; filename: string; format: string }> {
    try {
      const user = req?.user;
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.assigned_to={id:req?.user.id}
 
      if (filter_input.folder) {
        filter_input["folder"] = { id: filter_input.folder };
      }
 
      if (filter_input?.created_at) {
        filter_input.created_at = Between(
          startOfDay(new Date(filter_input?.created_at)),
          endOfDay(new Date(filter_input?.created_at))
        );
      }
 
      if (filter_input?.due_date) {
        filter_input.due_date = Between(
          startOfDay(new Date(filter_input?.due_date)),
          endOfDay(new Date(filter_input?.due_date))
        );
      }
 
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }
 
      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }
 
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        order,
        skip,
        take,
        relations: ["folder", "step", "user", "assigned_to", "task_notes","status","department","created_by"],
      };
 
      const data = await this.taskTableDbService.find(searchFilter);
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
 
      if (formatType === "pdf") {
        const title = "Task List";
        const columns = [
          "File Number",
          "Date Initiated",
          "From User",
          "Assigned To",
          "Task Name",
          "File Name",
          "Description",
          "Flow",
          "Step",
          "Due Date"
        ];
        
        const rows = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by.user_name,
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.folder.display_folder_name,
          record?.task_description || "-",
          record?.department?.department_name || "-",
          record?.step?.step_name || "-",
          formatDate(record?.due_date),
          // formatDate(record?.completed_date),
        ]);
        
        const pdfResult = await generatePDF(
          "task-report",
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
        const headerRow = [
          "File Number",
          "Date Initiated",
          "From User",
          "Assigned To",
          "Task Name",
          "File Name",
          "Description",
          "Flow",
          "Step",
          "Due Date"
        ];
 
        const taskData = data.map((record) => [
          record?.claim_number || "-",
          formatDate(record?.created_at),
          record?.created_by.user_name,
          record?.assigned_to?.user_name || "-",
          record?.task_name || "-",
          record?.folder.display_folder_name,
          record?.task_description || "-",
          record?.department.department_name || "-",
          record?.step.step_name || "-",
          formatDate(record?.due_date),
          // formatDate(record?.completed_date),
        ]);
 
        const filename = `task_list_${currentDate}.xlsx`;
        const csvBuffer = await xlsxExport(taskData, headerRow, "My Task List");
        return { stream: Buffer.from(csvBuffer), filename, format: "xlsx" };
      }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
 

  async getTaskCount(req, res, param: SearchInputDto, body: any) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = param.search_by;
      filter_input.search = param.search;
      

      //Date Filter
      if (filter_input?.created_at) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.created_at)), endOfDay(new Date(filter_input?.created_at)))
      }

      //Due date
      if (filter_input?.due_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
      }

      //Department
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }
      
      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }
      if (filter_input.folder) {
        filter_input["folder"] = {
          id: filter_input.folder,
        };
      }
     
      const data = await this.taskTableDbService.getFilteredStatusCounts(filter_input);

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task" },
            "en",
            data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

    async updateTaskDetails(req, res, id: string, body: UpdateTaskDto) {
      try {
        const existingData = await this.taskTableDbService.findOne({
          where: {
            id,
            is_deleted: false,
            is_active: true
          },
        });
        if (!existingData) {
          throw new CustomError({ code: 11002, source: "Task" });
        }
        // **Validation: Prevent redundant updates to is_locked**
        if (body.is_locked !== undefined && body.is_locked === existingData.is_locked) {
          throw new CustomError({ code: body.is_locked ? 110039 : 110040, source: "Task" })
          }
        const taskBind = new TaskTable().bind({
          ...existingData,
          ...body,
          id: req?.params.id,
          updated_by: req?.user?.id,
        });
        const updateTask = await this.taskTableDbService.save(taskBind);
        const updatedTask=await this.taskTableDbService.findOne({
          where: { id: id, is_active: true, is_deleted: false },
          relations: ["folder","folder.parent", "step","step.department", "user", "assigned_to","task_notes","task_history", "department"],
        });
        const rootFolder=await this.folderDbService.findOne({
          where: { claim_number: updatedTask.folder.claim_number, is_active: true, is_deleted: false,is_root:true },relations:["folder_type"]
        });

        const action = `<b>Task updated: ${updateTask?.task_id}</b>`;
        this.eventEmitter.emit("event.data.audit", {
          action: action,
          created_by: req?.user?.id,
          audit_type: AuditType.TASK,
          folder: updatedTask?.folder?.id,
          claim_name: updatedTask?.folder?.claim_number,
          folder_name: updatedTask?.folder?.folder_name,
        });
       const existingHistory = await this.taskHistoryDbService.findOne({
         where: { task: { id:id }, is_latest: true },});

         const taskHistoryBind=new TaskHistory().bind({
          ...existingHistory,
          is_latest:false
          })
        const updateTaskHistory = await this.taskHistoryDbService.save(taskHistoryBind)


        const taskHistoryDetails={
          assigned_to:updatedTask.assigned_to,
          date_initiated:updatedTask.created_at,
          task_description:updatedTask.task_description,
          document_date_captured:updatedTask.folder.created_at,
          document_type:updatedTask.folder.folder_properties?.document_type,
          folder_type:updatedTask.folder.parent?.folder_properties?.folder_type,
          department:updatedTask.step.department.department_name,
          status:updatedTask.status,
          priority:updatedTask.priority,
          file_number:updatedTask.claim_number,
          sub_claim_number:updateTask.sub_claim_number,
          modified_date:updatedTask.updated_at,
          document_name:updatedTask.folder.folder_name,
          folder_name:updatedTask.folder.parent.folder_name,
          task:updatedTask.id,
          due_date:updatedTask.due_date,
          is_latest:true,
          step: updatedTask.step,
          file_type:rootFolder.folder_type.name,
          file_name:rootFolder.insured_name,
          folder:updateTask.folder.id,
          operation:body.is_locked === true ? Operation.LOCK : body.is_locked === false ? Operation.UNLOCK : Operation.UPDATE
          
        }
        const taskHistory=await this.taskHistoryService.create(taskHistoryDetails)


        return res.status(200).send(
          this.i18n.handleSuccess(
            { actions: "update", source: "Task Master" },
            "en",
            {
              id: updateTask?.id,
            }
          )
        );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

    async getTaskDetail(req, res, id): Promise<any> {
      try {
        const findTask = await this.taskTableDbService.findOne({
          where: { id, is_active: true, is_deleted: false },
          relations: ["folder", "step", "user", "assigned_to","task_notes","task_history", "task_notes.created_by", "department","division","file_type","status"],
        });
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "retrived", source: "Task" },
              "en",
              {data: findTask}
            )
          );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

    async getDocumentTaskList(req, res, param, body): Promise<any> {
      try {
        const pagination = PaginationMapper(param);
        const order = OrderMapper(param);
        const filter_input = body?.filter ? { ...body.filter } : {};
        filter_input.is_deleted = false;
        // filter_input.search_by = "step_name";
        if (filter_input.folder) {
          filter_input["folder"] = {
            id: filter_input.folder,
          };
        }
        const filters = FilterMapper(filter_input, param);
        const { skip, take } = pagination;
        const searchFilter: any = {
          where: filters,
          skip,
          take,
          order,
          relations: [
            "folder", 
            // "step", "user", "assigned_to","task_notes"
          ],
        };
        const [data, total] =
          await this.taskTableDbService.findAndCount(searchFilter);
        const send_data = { data: data, total, pagination };
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "retrived", source: "Task details" },
              "en",
              PaginationResponse(send_data)
            )
          );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

    async bulkUpdateTask(req, res, body): Promise<any> {
      try {
        const user = req?.user;
        const { task_ids,  assigned_to, status, priority, due_date} = body;
        const tasks = await this.taskTableDbService.find({
          where: { id: In(task_ids) },
          relations: ["assigned_to", "user", "folder", "step", "task_notes", "task_history", "department", "folder.parent"],
        });
        if (!tasks || tasks.length === 0) {
          throw new CustomError({ code: 11002, source: "Task" });
        }
        let updateTasks = []
        let taskHistory = []
        for (let task of tasks) {
          updateTasks.push (new TaskTable().bind({
            ...task,
            status: status ? status : task.status,
            priority: priority ? priority : task.priority,
            due_date: due_date ? due_date : task.due_date,
            assigned_to: assigned_to ? new Account().bind({ id: assigned_to }) : task.assigned_to,
            updated_by: user?.id,
          }));
          const existingHistory = await this.taskHistoryDbService.findOne({
            where: { task: { id: tasks.id }, is_latest: true },});
   
          taskHistory.push(new TaskHistory().bind({
            ...existingHistory,
            is_latest:false
          }))
          taskHistory.push(new TaskHistory().bind({
            assigned_to: assigned_to ? new Account().bind({ id: assigned_to }) : task?.assigned_to,
            folder: task?.folder?.id,
            date_initiated: task?.created_at,
            task_description: task?.task_description,
            document_date_captured: task?.folder?.created_at,
            document_type: task?.folder?.folder_properties?.document_type,
            folder_type: task?.folder?.parent?.folder_properties?.folder_type,
            department: task?.department?.department_name,
            status: status ? status : task?.status,
            priority: priority ? priority : task?.priority,
            file_number: task?.claim_number,
            sub_claim_number: task?.sub_claim_number,
            modified_date: new Date(),
            document_name: task?.folder?.folder_name,
            folder_name: task?.folder?.parent?.folder_name,
            task: task?.id,
            created_by: user?.id,
            due_date:due_date ? due_date : task?.due_date,
            is_latest: true,
            step: task?.step,
            operation: body.is_lock === true ? Operation.LOCK : body.is_lock === false ? Operation.UNLOCK : Operation.UPDATE
          }))
        }
        
        const updatedTasks = await this.taskTableDbService.saveMultiple(updateTasks);
        await this.taskHistoryService.createMultiple(taskHistory)

        return res.status(200).send(
          this.i18n.handleSuccess(
            { actions: "update", source: "Task" },
            "en",
            { ids: task_ids }
          )
        );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

    async getAllTaskList(req,res,param):Promise<any>{
      try {
      const {body}=req
      const pagination = PaginationMapper(param)
      const order = OrderMapper(param)
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "claim_number,task_name,task_description";
      
      if (filter_input?.created_at) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.created_at)), endOfDay(new Date(filter_input?.created_at)))
      }

      if (filter_input?.due_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_date)), endOfDay(new Date(filter_input?.due_date)))
      }

      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.status) {
        filter_input["status"] = {
          id: filter_input.status,
        };
      }

      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }
      
      if (filter_input.folder) {
        filter_input["folder"] = {
          id: filter_input.folder,
        };
      }

      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }

      const filters = FilterMapper(filter_input, param)
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "step", "user", "assigned_to","task_notes","task_history","department","status",'division'],
      };
      const [data, total] =
        await this.taskTableDbService.findAndCount(searchFilter);
        const send_data = { data: data, total, pagination };
      
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
    }

  }
