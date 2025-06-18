import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { TaskAuditDbService } from "src/common/db-services/task-audit.db-service";
import { TaskAudit } from "src/common/entities/task-audit.entity";
import { FilterMapper } from "src/utility/filter.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { TaskTableDbService } from "src/common/db-services/task.db-service";

@Injectable()
export class TaskAuditService {
  constructor(
    private eventEmitter: EventEmitter2,
    private readonly taskAuditDbService: TaskAuditDbService,
    private readonly i18n: I18nIdmsService,
    private readonly taskTableDbService: TaskTableDbService
  ) {}

  onModuleInit(): any {
    this.eventEmitter.on("event.data.task_audit", this.create.bind(this));
  }

  async create(data: TaskAuditDbService): Promise<any> {
    try {
      let taskAudit = await new TaskAudit().bind({
        ...data,
      });
      await this.taskAuditDbService.save(taskAudit);
    } catch (error) {
      console.log("can not create task audit trail", error);
    }
  }

  async listAudit(req, res, param: SearchInputDto, body: any): Promise<any> {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      if (filter_input.task) {
        filter_input["task"] = {
          id: filter_input.task,
        };
      }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "task"],
      };
      const [data, total] =
        await this.taskAuditDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task Notes" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listTaskAudit(req, res) {
    try {
      const findTask = await this.taskAuditDbService.find({
        where: {
          task: { id: req?.params.id },
          is_active: true,
          is_deleted: false,
        },
        order: {created_at: 'DESC'},
        relations: ["task","created_by"],
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task" },
            "en",
            { data: findTask }
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
