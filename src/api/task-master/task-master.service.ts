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

@Injectable()
export class TaskMasterService {
  constructor(
    private readonly taskMasterTableDbService: TaskMasterTableDbService,
    private readonly i18n: I18nIdmsService,
    private readonly accountDbService: AccountDbService
  ) {}

  async createTaskMaster(req, res, body: CreateTaskMasterDto) {
    try {
      // Need to find where the task was already exist or not
      const validate = await this.taskMasterTableDbService.findOne({
        where: {
          task_name: body?.task_name,
        },
      });

      let taskMasterbind: any = {};

      console.log("Validate", validate);

      if (validate) {
        if (validate.is_deleted === true) {
          taskMasterbind = new TaskMasterTable().bind({
            ...validate,
            is_deleted: false,
            updated_by: req?.user?.id,
          });
        } else {
          throw new CustomError({ code: 11015, source: "Task" });
        }
      } else {
        taskMasterbind = new TaskMasterTable().bind({
          ...body,
          created_by: req?.user?.id,
        });
      }
      console.log("taskMasterbind", taskMasterbind);
      const create = await this.taskMasterTableDbService.save(taskMasterbind);
      console.log("create", create);

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "create", source: "Task Master" },
            "en"
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteTaskMaster(req, res, body: DeleteTaskMasterDto) {
    try {
      const deleteId = body.id;
      const validate = await this.taskMasterTableDbService.findOne({
        where: {
          id: deleteId,
          is_deleted: false,
        },
      });
      if (validate) {
        const taskMasterbind = new TaskMasterTable().bind({
          ...validate,
          is_deleted: true,
          deleted_by: req?.user?.id,
          deleted_at: new Date(),
        });
        const update = await this.taskMasterTableDbService.save(taskMasterbind);
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "delete", source: "Task Master" },
              "en",
              { id: validate.id }
            )
          );
      } else {
        throw new CustomError({ code: 11002, source: "Task Master" });
      }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getListAll(req, res, param: SearchInputDto) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "task_name";
      // If it was in relation need to create object and pass the ID
      if (filter_input.created_by) {
        filter_input["created_by"] = {
          id: filter_input.created_by
        }
      }
      
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      console.log("filters", filters);
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by"]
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

  async updateTaskMaster(req, res, body: CreateTaskMasterDto) {
    try {
      const update_id = req?.params.id;
      const existingData = await this.taskMasterTableDbService.findOne({
        where: {
          id: update_id,
          is_deleted: false,
        },
      });
      if (!existingData) {
        throw new CustomError({ code: 11002, source: "Task Master" });
      }

      const duplicateTask = await this.taskMasterTableDbService.findOne({
        where: {
          task_name: body.task_name,
          is_deleted: false,
          id: Not(update_id), // Exclude the current record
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
}
