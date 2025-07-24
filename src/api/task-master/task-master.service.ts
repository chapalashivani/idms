import { Injectable } from "@nestjs/common";
import {
  CreateTaskMasterDto,
  DeleteTaskMasterDto,
} from "./dto/task-master.dto";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { TaskMasterTableDbService } from "src/common/db-services/task-master.db-service";
import { TaskMasterTable } from "src/common/entities/task-master.entity";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { Not } from "typeorm";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { AuditType } from "src/common/entities/audit.entity";
import { Status } from "src/utility/constants.utils";
import { TaskTableDbService } from "src/common/db-services/task.db-service";

@Injectable()
export class TaskMasterService {
  constructor(
    private readonly taskMasterTableDbService: TaskMasterTableDbService,
    private readonly i18n: I18nIdmsService,
    private readonly accountDbService: AccountDbService,
    private eventEmitter: EventEmitter2,
    private readonly taskTableDbService: TaskTableDbService
  ) {}

  async createTaskMaster(req, res, body: CreateTaskMasterDto) {
    try {
      const isNameExist = await this.taskMasterTableDbService.findOne({
        where: {
          task_name: body?.task_name,
          is_active: true,
          is_deleted: false,
        },
      });

      if (isNameExist) {
        throw new CustomError({ code: 110037, source: "Task" });
      }

      const taskMasterbind = new TaskMasterTable().bind({
        ...body,
        created_by: req?.user?.id,
      });

      const create = await this.taskMasterTableDbService.save(taskMasterbind);
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "task_description_created",
          task_name:body?.task_name
        }, "en"
      )
  
      // const action = `<b>Task Description created: ${body?.task_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: AuditType.TASK,
        color_code:audit_message["color_code"]
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "create", source: "Task Master" },
            "en",
            { id: create.id }
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteTaskMaster(req, res, id: string) {
    try {
      const validate = await this.taskMasterTableDbService.findOne({
        where: {
          id,
          is_deleted: false,
        },
      });
      if (!validate) {
        throw new CustomError({ code: 11002, source: "Task Master" });
      }

      const linkedTask = await this.taskTableDbService.findOne({
          where: {
          task_master: { id: id },
          is_deleted: false,
          is_active: true,
          },
          relations: ["status"],
      });
      
      if (linkedTask && linkedTask.status?.name !== Status.COMPLETED) {
          throw new CustomError({ code: 110053, source: "Task Master" });
      }

      const taskMasterbind = new TaskMasterTable().bind({
        ...validate,
        is_deleted: true,
        is_active: false,
        deleted_by: req?.user?.id,
        deleted_at: new Date(),
      });
      const update = await this.taskMasterTableDbService.save(taskMasterbind);
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "task_description_deleted",
          task_name:validate?.task_name
        }, "en"
      )
  
     
      // const action = `<b>Task Description deleted: ${validate?.task_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: AuditType.TASK,
        color_code:audit_message["color_code"]
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "delete", source: "Task Master" },
            "en",
            { id: update.id }
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getListAll(req, res, param: SearchInputDto, body: any) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.is_active = true;
      filter_input.search_by = "task_name";
      // If it was in relation need to create object and pass the ID
      if (filter_input.created_by) {
        filter_input["created_by"] = {
          id: filter_input.created_by,
        };
      }

      if (filter_input.division) {
        filter_input["division"] = {
          id: filter_input.division,
        };
      }

      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by","division"],
      };
      const [data, total] =
        await this.taskMasterTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task Master" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateTaskMaster(req, res, id, body: CreateTaskMasterDto) {
    try {
      const existingData = await this.taskMasterTableDbService.findOne({
        where: {
          id,
          is_deleted: false,
          is_active: true,
        },
      });
      if (!existingData) {
        throw new CustomError({ code: 11002, source: "Task Master" });
      }

      const duplicateTask = await this.taskMasterTableDbService.findOne({
        where: {
          task_name: body.task_name,
          is_deleted: false,
          id: Not(id),
        },
      });
      if (duplicateTask) {
        throw new CustomError({ code: 110037, source: "Task" });
      }

      const taskMasterBind = new TaskMasterTable().bind({
        ...body,
        id: req?.params.id,
        updated_by: req?.user?.id,
      });
      const updateTaskMaster =
        await this.taskMasterTableDbService.save(taskMasterBind);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_description_updated",
            task_name:existingData?.task_name
          }, "en"
        )
    
        // const action = `<b>Task Description updated: ${existingData?.task_name}</b>`;
        this.eventEmitter.emit("event.data.audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          audit_type: AuditType.TASK,
          color_code:audit_message["color_code"]
        });
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "update", source: "Task Master" },
          "en",
          {
            id: updateTaskMaster?.id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getTaskMaster(req, res, id): Promise<any> {
    try {
      const findTaskMaster = await this.taskMasterTableDbService.findOne({
        where: { id, is_active: true, is_deleted: false },
        relations: ["created_by", "division"],
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task Master" },
            "en",
            { data: findTaskMaster }
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
