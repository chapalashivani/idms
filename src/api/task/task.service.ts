import { Injectable } from "@nestjs/common";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { FilterMapper } from "src/utility/filter.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { TaskTable } from "src/common/entities/task.entity";
import { FolderDbService } from "src/common/db-services/folder.db-service";
import { Folder } from "src/common/entities/folder.entity";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { CreateTaskDto, UpdateTaskDto } from "./dto/task.dto";
import { Not } from "typeorm";
import { Account } from "src/common/entities/account.entity";
import { StepsTableDbService } from "src/common/db-services/steps.db-service";
import { StepsTable } from "src/common/entities/steps.entity";
import { format } from "fast-csv";
import * as puppeteer from "puppeteer";
import * as fs from "fs";
import * as path from "path";
import * as Handlebars from "handlebars";

@Injectable()
export class TaskService {
  constructor(
    private readonly taskTableDbService: TaskTableDbService,
    private readonly i18n: I18nIdmsService,
    private readonly folderDbService: FolderDbService,
    private readonly accountDbService: AccountDbService,
    private readonly stepDbService: StepsTableDbService
  ) {}

  async createManualTask(req, res, body: CreateTaskDto) {
    try {
      const folder = await this.folderDbService.findOne({
        where: { id: body?.folder, is_active: true, is_deleted: false },
      });

      if (!folder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }

      const from_user = await this.accountDbService.findOne({
        where: { id: body?.user, is_active: true, is_deleted: false },
      });

      if (!from_user) {
        throw new CustomError({ code: 11002, source: "From User" });
      }

      const assigned_user = await this.accountDbService.findOne({
        where: { id: body?.assigned_to, is_active: true, is_deleted: false },
      });
      if (!assigned_user) {
        throw new CustomError({ code: 11002, source: "Assigned User" });
      }

      const step = await this.stepDbService.findOne({
        where: { id: body?.step, is_active: true, is_deleted: false },
      });
      if (!step) {
        throw new CustomError({ code: 11002, source: "Step" });
      }

      const taskBind = new TaskTable().bind({
        ...body,
        step: new StepsTable().bind({id: step.id}),
        user: new Account().bind({id: from_user.id}),
        assigned_to: new Account().bind({id: assigned_user.id}),
        folder: new Folder().bind({ id: folder.id }),
        created_by: req?.user?.id,
      });

      const createTask = await this.taskTableDbService.save(taskBind);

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
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "step", "user", "assigned_to","task_notes"],
      };
      const [data, total] =
        await this.taskTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Steps" },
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
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      // filter_input.search_by = "step_name";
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
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "step", "user", "assigned_to","task_notes", "department"],
      };
      const [data, total] =
        await this.taskTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Steps" },
            "en",
            PaginationResponse(send_data)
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
        throw new CustomError({ code: 11002, source: "Task Master" });
      }
      const taskBind = new TaskTable().bind({
        ...existingData,
        ...body,
        id: req?.params.id,
        updated_by: req?.user?.id,
      });
      const updateTask = await this.taskTableDbService.save(taskBind);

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
        relations: ["folder", "step", "user", "assigned_to","task_notes","department"]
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

  async exportTask(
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
  
      const filters = FilterMapper(filter_input, param);
      const searchFilter: any = {
        where: filters,
        order,
        relations: ["folder", "step", "user", "assigned_to", "task_notes"],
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
        const templatePath = path.join(__dirname, "../../../views/task-report.hbs");
        const templateHtml = fs.readFileSync(templatePath, "utf8");
        const compiledTemplate = Handlebars.compile(templateHtml);

        const taskData = data.map((record) => ({
          taskName: record?.task_name || "-",
          taskDescription: record?.task_description || "-",
          claimNumber: record?.claim_number || "-",
          dateInitiated: formatDate(record?.created_at),
          assignedTo: record?.assigned_to?.user_name || "-",
          status: record?.status || "-",
          priority: record?.priority || "-",
          dueDate: formatDate(record?.due_date),
          completionDate: formatDate(record?.completed_date),
        }));

        const htmlContent = compiledTemplate({ tasks: taskData });

        const browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();
        await page.setContent(htmlContent, { waitUntil: "networkidle0" });

        const pdfBuffer = await page.pdf({
          format: "A4",
          printBackground: true,
        });

        await browser.close();

        return { stream: Buffer.from(pdfBuffer), filename: `task_list_${currentDate}.pdf`, format: "pdf" };
      } else {
        const csvData = data.map((record) => ({
          "Task Name": record?.task_name || "-",
          "Task Description": record?.task_description || "-",
          "Claim Number": record?.claim_number || "-",
          "Date Initiated": formatDate(record?.created_at),
          "Assigned To": record?.assigned_to?.user_name || "-",
          Status: record?.status || "-",
          "Task Priority": record?.priority || "-",
          "Due Date": formatDate(record?.due_date),
          "Completion Date": formatDate(record?.completed_date),
        }));
  
        const csvStream = format({ headers: true });
        csvData.forEach((record) => csvStream.write(record));
        csvStream.end();
  
        const filename = `task_list_${currentDate}.csv`;
        return { stream: csvStream, filename, format: "csv" };
      }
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
}
