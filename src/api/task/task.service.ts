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
import { TaskHistoryService } from "../task-history/task-history.service";
import { TaskHistoryDbService } from "src/common/db-services/task-history.db-service";
import {TaskHistory} from "src/common/entities/task-history.entity"
import { SubTaskHistory } from "src/common/entities/sub_task_history.entity";
import { SubTaskHistoryDbService } from "src/common/db-services/sub-task-history.db-service";
import { SubTaskHistoryService } from "../sub-task-history/sub-task-history.service";

@Injectable()
export class TaskService {
  constructor(
    private readonly taskTableDbService: TaskTableDbService,
    private readonly i18n: I18nIdmsService,
    private readonly folderDbService: FolderDbService,
    private readonly accountDbService: AccountDbService,
    private readonly stepDbService: StepsTableDbService,
    private readonly taskHistoryService: TaskHistoryService,
    private readonly taskHistoryDbService:TaskHistoryDbService,
    private readonly subTaskHistoryService:SubTaskHistoryService
  ) {}

    async createManualTask(req, res, body: CreateTaskDto) {
      // try {
        const folder = await this.folderDbService.findOne({
          where: { id: body?.folder, is_active: true, is_deleted: false },relations:["department","folder_type","parent","parent.folder_type"]
        });
        console.log("folder",folder)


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
          where: { id: body?.step, is_active: true, is_deleted: false },relations:["department"],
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
        console.log("createTask",createTask)
        console.log("doc_type",folder.folder_properties.document_type)
        console.log("fol_type",folder.parent.folder_properties.folder_type)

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
        }

        // const subtaskHistory = await this.taskHistoryService.create(subTaskHistory)

        const subtaskHistoryBind = await new SubTaskHistory().bind(taskHistoryDetails)
        console.log("subtaskHistory",subtaskHistoryBind)

        const savedSubTaskHistory = await this.subTaskHistoryService.create(subtaskHistoryBind)



        const history= new TaskHistory().bind({
          // assigned_to:createTask.assigned_to,
          // date_initiated:createTask.created_at,
          // task_description:createTask.task_description,
          // document_date_captured:folder.created_at,
          // document_type:folder.folder_properties?.document_type,
          // folder_type:folder.parent?.folder_properties?.folder_type,
          // department:step.department.department_name,
          // status:createTask.status,
          // priority:createTask.priority,
          // file_number:createTask.claim_number,
          // sub_claim_number:createTask.sub_claim_number,
          // modified_date:createTask.updated_at,
          // document_name:folder.folder_name,
          // folder_name:folder.parent.folder_name,
          // task:createTask.id,
          ...taskHistoryDetails,
          // sub_task_history: [new TaskHistory().bind({id:savedSubTaskHistory.id} )]
        })

        const taskHistory=await this.taskHistoryService.create(history)
        console.log("subtaskHistoryid",history.sub_task_history)
       

        return res.status(200).send(
          this.i18n.handleSuccess({ actions: "create", source: "Task" }, "en", {
            id: createTask?.id,
          })
        );
      // } catch (e) {
        // return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      // }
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
        relations: ["folder", "step", "user", "assigned_to"],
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

  async getUserTaskList(req, res, param: SearchInputDto) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      // filter_input.search_by = "step_name";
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
        relations: ["folder", "step", "user", "assigned_to"],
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
      // try {
        const existingData = await this.taskTableDbService.findOne({
          where: {
            id,
            is_deleted: false,
            is_active: true
          },
        });
        const folder = await this.folderDbService.findOne({
          where: { id: body?.folder, is_active: true, is_deleted: false },relations:["department","folder_type","parent","parent.folder_type"]
        });
        console.log("folder")


        const step = await this.stepDbService.findOne({
          where: { id: existingData?.step, is_active: true, is_deleted: false },relations:["department"],
        });
        console.log("step",step)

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
        console.log("updateTask",updateTask)
        const subTaskHistory= new TaskHistory().bind({
          assigned_to:updateTask.assigned_to,
          date_initiated:updateTask.created_at,
          document_date_captured:folder.created_at,
          document_type:folder.folder_properties?.document_type,
          folder_type:folder.parent?.folder_properties?.folder_type,
          department:step.department.department_name,
          status:updateTask.status,
          priority:updateTask.priority,
          file_number:updateTask.claim_number,
          sub_claim_number:updateTask.sub_claim_number,
          modified_date:updateTask.updated_at,
          document_name:folder.folder_name,
          folder_name:folder.parent.folder_name
          
        })
       
        const subTaskHistorydetails=await this.taskHistoryService.create(subTaskHistory)
         console.log("subTaskHistorydetails",subTaskHistorydetails)
         console.log("req.params.id",req?.params.id)

        const parentTaskHistory = await this.taskHistoryDbService.findOne({
          where: {  task:{id:id} },
          relations: ["sub_task_history"] // Fetch existing sub-task history
        });

        console.log("parentTaskHistory",parentTaskHistory)

        parentTaskHistory.assigned_to = updateTask.assigned_to;
        parentTaskHistory.date_initiated = updateTask.created_at;
        parentTaskHistory.document_date_captured = folder.created_at;
        parentTaskHistory.document_type = folder.folder_properties?.document_type;
        parentTaskHistory.folder_type = folder.parent?.folder_properties?.folder_type;
        parentTaskHistory.department = step.department.department_name;
        parentTaskHistory.status = updateTask.status;
        parentTaskHistory.priority = updateTask.priority;
        parentTaskHistory.file_number = updateTask.claim_number;
        parentTaskHistory.sub_claim_number = updateTask.sub_claim_number;
        parentTaskHistory.modified_date = updateTask.updated_at;
        parentTaskHistory.document_name = folder.folder_name;
        parentTaskHistory.folder_name = folder.parent.folder_name;
        // parentTaskHistory.sub_task_history=
        parentTaskHistory.sub_task_history = [
          ...(parentTaskHistory.sub_task_history || []), // Keep existing sub-task history
          new TaskHistory().bind({ id: subTaskHistorydetails.id }) // Add the new one
        ];

        console.log("updatedParent task history",parentTaskHistory)

        return res.status(200).send(
          this.i18n.handleSuccess(
            { actions: "update", source: "Task Master" },
            "en",
            {
              id: updateTask?.id,
            }
          )
        );
      // } catch (e) {
      //   return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      // }
    }
}
