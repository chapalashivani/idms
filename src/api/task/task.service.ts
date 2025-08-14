import { Injectable } from "@nestjs/common";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { FilterMapper } from "src/utility/filter.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { AssignedType, StatusType, TaskTable } from "src/common/entities/task.entity";
import { FolderDbService } from "src/common/db-services/folder.db-service";
import { Folder } from "src/common/entities/folder.entity";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { CreateTaskDto, TaskReassignDto, UpdateTaskDto } from "./dto/task.dto";
import { Between, In, LessThan, Like, Not } from "typeorm";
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
import { StatusDbService } from "src/common/db-services/status.db-service";
import { TaskMasterTableDbService } from "src/common/db-services/task-master.db-service";
import { formatDate, formatDueDate, Status, toUTCDateString, toUTCDueDateString } from "src/utility/constants.utils";
import { NotificationsService } from "../notifications/notifications.service";
import { Notifications, notificationType } from "src/common/entities/notifications.entity";
import { ExceptionDbService } from "src/common/db-services/exception.db-service";
import { ExceptionTable, IssueType } from "src/common/entities/exception.entity";
import { DivisionDbService } from "src/common/db-services/division.db-service";
import { TaskMasterService } from "../task-master/task-master.service";
import { TaskMasterTable } from "src/common/entities/task-master.entity";
import { Division } from "src/common/entities/division.entity";
import { sendNotification } from "../../utility/notification-utility.service";
import { DivisionAccountsTableDbService } from "src/common/db-services/division-account.db-service";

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
    private readonly taskHistoryDbService: TaskHistoryDbService,
    private readonly statusDbService: StatusDbService,
    private readonly taskMasterTableDbService: TaskMasterTableDbService,
    private readonly notificationsService: NotificationsService,
    private readonly exceptionDbService: ExceptionDbService,
    private readonly divisionDbService: DivisionDbService,
    private readonly taskMasterService: TaskMasterService,
    private readonly divisionAccountsService: DivisionAccountsTableDbService

  ) { }

  //ROUND ROBIN
  async assignUserWithLeastTasks(division:Division,folder:Folder,user:any): Promise<any> {
    try {
      // console.log("division",division)
      // console.log("folder",folder)
     let checkdivision = division?.accounts.find((d) => d.account?.id == user?.id);
     if(checkdivision) {
      let assigned_users = division?.accounts?.map((d) => d.account?.id);
      // console.log("folder",folder?.entity_setting?.id)
      // console.log("folder",assigned_users);
      let filterAccount = await this.accountDbService.find({
        where: { 
          id: In(assigned_users), 
          is_active: true, 
          is_deleted: false,
          groups:{
            roles:{
              permissions:{
                entity_setting:{
                  id:folder?.entity_setting?.id
                },
                permission_name: Like('%:view%')
              }
            }
          }
        },
      });
      if(filterAccount) {
        let user = await this.taskTableDbService.getActiveTasksCountUser(filterAccount.map((d) => d?.id));
        let adminAccounts = division?.accounts?.filter((d) => d?.is_admin == true)
        const randomAdmin = adminAccounts?.length ? adminAccounts[Math.floor(Math.random() * adminAccounts.length)] : null;
        return user ? user : randomAdmin?.account?.id;
      } else {
        let adminAccounts = division?.accounts?.filter((d) => d?.is_admin == true)
        const randomAdmin = adminAccounts?.length ? adminAccounts[Math.floor(Math.random() * adminAccounts.length)] : null;
        return randomAdmin?.account?.id;
      }
     } else {
        let adminAccounts = division?.accounts?.filter((d) => d?.is_admin == true)
        const randomAdmin = adminAccounts?.length ? adminAccounts[Math.floor(Math.random() * adminAccounts.length)] : null;
        return randomAdmin?.account?.id;
     }
      
      
      // console.log("folder",user);
      
      // let userTaskCounts = {};
      // let minCount = Infinity;
      // let userWithMinCount = null;
      // for (const userId of assigned_users) {
      //   const count = await this.taskTableDbService.count({
      //     where: {
      //       assigned_to: { id: userId },
      //       is_active: true,
      //       is_deleted: false
      //     }
      //   });

      //   userTaskCounts[userId] = count;

      //   if (count < minCount) {
      //     minCount = count;
      //     userWithMinCount = userId;
      //   }
      // }
      // const minUsers = Object.keys(userTaskCounts).filter(
      //   id => userTaskCounts[id] === minCount
      // );
      // return minUsers[Math.floor(Math.random() * minUsers.length)];


    } catch (e) {
      throw e?.message;
    }
  }

  async createManualTask(req, res, body: CreateTaskDto) {
    const user = req?.user;
    try {
      if (body?.root_id) {
        const rootFolder = this.folderDbService.find({ where: { id: body?.root_id, is_active: true, is_deleted: false, is_root: true } })
        if (!rootFolder) {
          throw new CustomError({ code: 11002, source: "Root Folder" });
        }
      }

      const folder = await this.folderDbService.findOne({
        where: { id: body?.folder, is_active: true, is_deleted: false }, relations: ["department", "folder_type", "parent", "parent.folder_type","entity_setting"]
      });

      if (!folder) {
        throw new CustomError({ code: 11002, source: "Document" });
      }

      const division = await this.divisionDbService.findOne({
        where: { 
          id: body?.division, is_active: true, is_deleted: false 
        },
        relations: ["accounts", "accounts.account"]
      })

      if (!division) {
        throw new CustomError({ code: 11002, source: "Division" });
      }

      let claimFolder
      if (body?.file_number) {
        claimFolder = await this.folderDbService.findOne({
          where: { file_number: body?.file_number, is_active: true, is_deleted: false, is_root: true }, relations: ["folder_type"]
        });
      } else {
        claimFolder = await this.folderDbService.findOne({
          where: { file_number: folder?.file_number, is_active: true, is_deleted: false, is_root: true }, relations: ["folder_type"]
        });
      }
      
      let assigned_user
      if (body.assigned_type === AssignedType.USER) {
        const checkUser = await this.accountDbService.findOne({
          where: { id: body?.assigned_to, is_active: true, is_deleted: false },
        });

        if (!checkUser) {
          throw new CustomError({ code: 11002, source: "Assigned User" });
        }
        assigned_user = checkUser?.id;
      } else if(body.assigned_type === AssignedType.DEPARTMENT) {
        assigned_user = await this.assignUserWithLeastTasks(division,folder,user);
      } else if (!body.assigned_type) {
        assigned_user = null;
      }

      const step = await this.stepDbService.findOne({
        where: { id: body?.step, is_active: true, is_deleted: false }, relations: ["department"],
      });
      if (!step) {
        throw new CustomError({ code: 11002, source: "Step" });
      }

      const findTasks = await this.taskTableDbService.find({ where: { id: In(body?.linked_task_ids), is_active: true, is_deleted: false } })

      const invalidTaskIds = body?.linked_task_ids.filter(id => !findTasks.map(i => i.id).includes(id));
      if (invalidTaskIds.length) {
        throw new Error(`Invalid Task are ${invalidTaskIds}`);
      }

      if (!body?.task_master && body?.task_name && body.task_description) {
        const taskMasterBody = new TaskMasterTable().bind({
          task_name: body?.task_name,
          task_description: body?.task_description,
          division: body.division,
          created_by:user?.id
        });
        const taskMaster = await this.taskMasterTableDbService.save(taskMasterBody)
        body.task_master = taskMaster.id;
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_description_created",
            task_name:body?.task_name
          },  "en"
        )
        this.eventEmitter.emit("event.data.audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          audit_type: AuditType.TASK,
          color_code:audit_message["color_code"]
        });
      }

      if (!body.task_master && !body.task_name && !body.task_description) {
        throw new CustomError({ code: 110052, source: "Task master" });

      }
      let isTaskStarted
      if (body?.status){
        const status = await this.statusDbService.findOne({
          where: { id: body?.status, is_active: true, is_deleted: false },
        })
        if(status?.name === Status.IN_PROGRESS){
          isTaskStarted=true
        }
        }

      const taskBind = new TaskTable().bind({
        ...body,
        step: new StepsTable().bind({ id: step.id }),
        user: new Account().bind({ id: user?.id }),
        assigned_to: assigned_user ? new Account().bind({ id: assigned_user }) : null,
        folder: new Folder().bind({ id: folder.id }),
        created_by: req?.user?.id,
        watchers: (body.watchersId || []).map((d) => {
          return new Account().bind({ id: d })
        }),
        linked_task: body?.linked_task_ids && body?.linked_task_ids.length ? body?.linked_task_ids.map(id => new TaskTable().bind({ id })) : [],
      });

      const createTask = await this.taskTableDbService.save(taskBind);

      const fullTask = await this.taskTableDbService.findOne({
        where: { id: createTask?.id },
        relations: ["assigned_to", "watchers", "step", "folder", "created_by", "task_master", "division","status"]
      });

      //Watcher Notification
      if (fullTask?.watchers && fullTask?.watchers.length) {
        
        await sendNotification({
          notifyService: this.notificationsService,
          userIds: fullTask?.watchers.map(w=>w.id),
          createdBy: req?.user?.id,
          i18nService: this.i18n,
          action: "task_created_with_watcher",
          taskId: fullTask?.task_id,
          taskName: fullTask?.task_master?.task_name,
          taskDbId:fullTask.id
        });
        
      }

      if(fullTask?.assigned_to){
        await sendNotification({
          notifyService: this.notificationsService,
          userIds: [fullTask?.assigned_to?.id],
          createdBy: req?.user?.id,
          i18nService: this.i18n,
          action: "task_assigned",
          taskId: fullTask?.task_id,
          taskName: fullTask?.task_master?.task_name,
          user:req?.user.user_name,
          taskDbId:fullTask.id
        });
      }

      //Assigned and un assigned Notification
      if (fullTask?.assigned_to || fullTask?.assigned_to===null) {
        const divisionData = await this.divisionAccountsService.find({
          where: {
            is_admin:true,
            division:{
              id:fullTask?.division?.id
            }  
          },
          relations: ["account", "division"]
        });
 
        const adminAccounts = divisionData?.map(acc => acc?.account?.id)
        
        let assignedToUser
        if(fullTask.assigned_to){
        assignedToUser = await this.accountDbService.findOne({
          where: { id: fullTask?.assigned_to?.id }
        });
      }
        await sendNotification({
          notifyService: this.notificationsService,
          userIds: adminAccounts,
          createdBy: req?.user?.id,
          i18nService: this.i18n,
          action: fullTask.assigned_to ? "task_assigned_to_division_admin":"task_unassigned_division_admin",
          taskId: fullTask?.task_id,
          taskName: fullTask?.task_master?.task_name,
          user:req?.user.user_name,
          taskDbId:fullTask.id,
          assigned_to: assignedToUser?.account_name,
          division_name: divisionData[0]?.division?.division_name
        })
        
      }



      // const notificationUsers = [
      //   ...(fullTask?.assigned_to ? [fullTask.assigned_to.id] : []),
      //   ...(fullTask?.watchers?.map(w => w.id) || [])
      // ];


      // const notifications = notificationUsers.map(userId =>
      //   new Notifications().bind({
      //     ...notificationContent,
      //     user: userId,
      //     created_by: user?.id,
      //   })
      // );

      // await this.notificationsService.create(notifications, notificationUsers);

      if (body?.linked_task_ids && body?.linked_task_ids.length) {
        const reverseTaskBind = await Promise.all(body?.linked_task_ids.map(async i => {
          const find_reverse_task = await this.taskTableDbService.findOne({
            where: { id: i, is_active: true, is_deleted: false },
            relations: ['linked_task']
          });
          let prevLinkedTasks;
          if (find_reverse_task?.linked_task.length) {
            prevLinkedTasks = [...find_reverse_task?.linked_task.map(i => i.id), createTask?.id]
          } else {
            prevLinkedTasks = [createTask?.id]
          }
          return new TaskTable().bind({
            id: i,
            linked_task: prevLinkedTasks.map((d) => {
              return new TaskTable().bind({ id: d });
            }),
          })
        }))
        await this.taskTableDbService.saveMultiple(reverseTaskBind)
      }
      let audit_message = await this.i18n.handleAudit(
        {
          actions: createTask.assigned_to ? "task_created_and_assigned" : "task_created_unassigned",
          assigned_to:fullTask?.assigned_to?.user_name
        }, "en"
      )

      // const taskAction = `Task is created and assigned to <b>${assigned_user?.user_name}</b>`;
      this.eventEmitter.emit("event.data.task_audit", {
        action: audit_message["message"],
        created_by: req?.user?.id,
        task: createTask?.id,
        color_code:audit_message["color_code"]
      });

      const taskHistoryDetails = {
        assigned_to: createTask.assigned_to,
        date_initiated: toUTCDateString(createTask.created_at),
        document_date_captured: toUTCDateString(folder.created_at),
        document_type: folder.folder_properties?.document_type,
        document_description: folder.folder_properties?.document_description,
        folder_type: folder.parent?.folder_properties?.folder_type,
        department: step.department.department_name,
        status: createTask.status,
        priority: createTask.priority,
        file_number: createTask.file_number,
        sub_claim_number: createTask.sub_claim_number,
        modified_date: toUTCDateString(createTask.updated_at),
        document_name: folder.display_folder_name,
        folder_name: folder.parent.folder_name,
        task: createTask.id,
        due_date: createTask.due_date ? toUTCDueDateString(createTask.due_date):null,
        is_latest: true,
        step: createTask.step,
        file_name: claimFolder?.insured_name ? claimFolder?.insured_name : null,
        file_type: claimFolder?.folder_type?.name ? claimFolder?.folder_type?.name : null,
        operation: Operation.CREATE,
        folder: folder.id,
        task_master: createTask?.task_master,
        created_by: user?.id,
        start_time:isTaskStarted? createTask.created_at : null
      }
      const taskHistory = await this.taskHistoryService.create(taskHistoryDetails)
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "create", source: `Task ${fullTask?.task_id}` }, "en", {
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

      filter_input.search_by = "file_number,task_master.task_name,task_master.task_description,task_id";

      if(filter_input?.id) {
        filter_input.id = Not(filter_input.id);
      }

      //Date Filter
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)));
        delete filter_input?.start_date;
        delete filter_input?.end_date;
      }

      //Document Date Filter
      if (filter_input?.document_start_date && filter_input?.document_end_date) {
        filter_input["folder"] = {
          created_at: Between(startOfDay(new Date(filter_input?.document_start_date)), endOfDay(new Date(filter_input?.document_end_date)))
        }
        delete filter_input?.document_start_date;
        delete filter_input?.document_end_date;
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

      if (filter_input.division) {
        filter_input["division"] = {
          id: filter_input.division,
        };
      } 
      if(param?.type == "task_panel") {
        const userDivisions = await this.divisionDbService.find({
          where: [
            {
              accounts: { account: { id: req?.user?.id } },
              is_common: true,
              is_active: true,
              is_deleted: false
            },
            {
              accounts: { account: { id: req?.user?.id }, is_admin: true },
              is_active: true,
              is_deleted: false
            },
            {
              accounts: { account: { id: req?.user?.id }},
              is_active: true,
              is_deleted: false
            }
          ],
          relations: ["accounts", "accounts.account"],
        });
        
        const commonDivision = userDivisions.find(d => d.is_common);
        const allowedDivisionIds = userDivisions.map(d => d.id);
        filter_input["division"] = commonDivision ? {} : { id: In(allowedDivisionIds) };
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

      if (filter_input.watchers) {
        filter_input["watchers"] = {
          id: In(filter_input.watchers),
        };
      }

      if (filter_input.root_id) {
        filter_input["root_id"] = {
          id: filter_input.root_id,
        };
      }

      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "step", "user", "assigned_to", "task_notes", "task_history", "department", "task_master", "watchers", "linked_task","locked_by","division"],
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
      filter_input.search_by = "file_number,task_master.task_name,task_master.task_description,task_id,step.step_name";

      filter_input.assigned_to = { id: user?.id }

      if (filter_input.file_number) {
        filter_input["file_number"] = filter_input.file_number;
      }

      //Date Filter
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)));
        delete filter_input?.start_date;
        delete filter_input?.end_date;
      }

      //Due date
      if (filter_input?.due_start_date && filter_input?.due_end_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_start_date)), endOfDay(new Date(filter_input?.due_end_date)));
        delete filter_input?.due_start_date;
        delete filter_input?.due_end_date;
      }

      if (filter_input.priority) {
        filter_input["priority"] = filter_input.priority;
      }

      //Flow
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.file_type) {
        filter_input["file_type"] = {
          id: filter_input.file_type,
        };
      }

      //Watcher
      if (filter_input.watchers) {
        filter_input["watchers"] = {
          id: In(filter_input.watchers),
        };
      }

      //Step
      if (filter_input.step) {
        filter_input["step"] = {
          id: filter_input.step,
        };
      }


      // if (filter_input?.document_start_date && filter_input?.document_end_date) {
      //   filter_input["folder"] = {
      //     created_at: Between(startOfDay(new Date(filter_input?.document_start_date)), endOfDay(new Date(filter_input?.document_end_date)))
      //   }
      //   delete filter_input?.document_start_date;
      //   delete filter_input?.document_end_date;
      // }

      
      if (filter_input?.overdue) {
        const today = new Date();
        filter_input.due_date = LessThan(startOfDay(today));
        delete filter_input.overdue;
      }

      if (filter_input.division) {
        filter_input["division"] = {
          id: filter_input.division,
        };
      }

      if (filter_input.status) {
        filter_input["status"] = {
          id: filter_input.status,
        };
      }

      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "file_type", "folder.folder_type", "step", "user", "assigned_to", "task_notes", "task_history", "department", "status", 'division', 'task_master','locked_by',"division","released_by","root_id"],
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

  async exportTaskReport(
    res,
    req,
    param,
    body
  ): Promise<{ stream: any; filename: string }> {
    try {
      const user = req?.user;
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "task_master.task_name,task_id,step.step_name";
      filter_input.assigned_to = { id: user?.id }

       //Date Filter
       if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)));
        delete filter_input?.start_date;
        delete filter_input?.end_date;
      }

      if (filter_input?.overdue) {
        const today = new Date();
        filter_input.due_date = LessThan(startOfDay(today));
        delete filter_input.overdue;
      }

      
      if (filter_input.status) {
        filter_input["status"] = {
          id: filter_input.status,
        };
      }
     
      const filters = FilterMapper(filter_input, param);
      const searchFilter: any = {
        where: filters,
        order,
        relations: ["folder", "step", "user", "assigned_to", "task_notes", "created_by", "department", "status", "task_master", "watchers"],
      };


      const data = await this.taskTableDbService.find(searchFilter);
      if (!data || data.length === 0) {
        throw new Error("No tasks found");
      }

      const formatType = body.format?.toLowerCase() || "csv";
      const currentDate = new Date().toISOString().split("T")[0];
      const headerRow = [
        "Task Id",
        "Task Name",
        "Step",
        "Assignee",
        "Status",
        "Priority",
        "Due Date",
      ];

      const taskData = data.map((record) => [
        record.task_id|| "-",
        record?.task_master?.task_name || "-",
        record?.step?.step_name || "-",
        record?.assigned_to?.user_name || "-",
        record?.status?.name || "-",
        record?.priority || "-",
        formatDueDate(record?.due_date, user),
      ]);
      
      const unixTime = Math.floor(new Date().getTime() / 1000);
      if (body.format === "csv") {
        const filename = `task_analysis_report_${currentDate}_${unixTime}.xlsx`;

        const csvBuffer = await xlsxExport(taskData, headerRow, "All Task List");
        return { stream: Buffer.from(csvBuffer), filename };
      } else if (body.format === "pdf") {
        const pdfResult = await generatePDF(
          "task-report",
          "Task Analysis Report",
          headerRow,
          taskData,
          "A4"
        );
        return {
          stream: Buffer.from(pdfResult),
          filename: `task_analysis_report_${currentDate}_${unixTime}.pdf`
        };
      }

    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async exportAllTask(
    res,
    req,
    param,
    body
  ): Promise<any> {
    try {
      const user = req?.user;
      const { body } = req
      const pagination = PaginationMapper(param)
      const order = OrderMapper(param)
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "file_number,task_master.task_name,task_master.task_description,task_id";

      //Date Filter
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)));
        delete filter_input?.start_date;
        delete filter_input?.end_date;
      }

      //Document Date Filter
      // if (filter_input?.document_start_date && filter_input?.document_end_date) {
      //   filter_input["folder"] = {
      //     created_at: Between(startOfDay(new Date(filter_input?.document_start_date)), endOfDay(new Date(filter_input?.document_end_date)))
      //   }
      //   delete filter_input?.document_start_date;
      //   delete filter_input?.document_end_date;
      // }

      if (filter_input?.due_start_date && filter_input?.due_end_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_start_date)), endOfDay(new Date(filter_input?.due_end_date)));
        delete filter_input?.due_start_date;
        delete filter_input?.due_end_date;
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

      if (filter_input.file_number) {
        filter_input["file_number"] = filter_input.file_number;
      }

      if (filter_input.priority) {
        filter_input["priority"] = filter_input.priority;
      }

      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }

      if (filter_input.watchers) {
        filter_input["watchers"] = {
          id: In(filter_input.watchers),
        };
      }

      if (filter_input.file_type) {
        filter_input["file_type"] = filter_input.file_type;
      }

      if (filter_input.division) {
        filter_input["division"] = {
          id: filter_input.division,
        };
      }

      const filters = FilterMapper(filter_input, param)
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        order,
        relations: [ "step", "assigned_to", "department", "status", "task_master","created_by","department","locked_by","watchers"],
      };
      const data=
        await this.taskTableDbService.find(searchFilter);

      if (!data || data.length === 0) {
        throw new Error("No tasks found");
      }
      const formatType = body.format?.toLowerCase() || "csv";
      const currentDate = new Date().toISOString().split("T")[0];


      const headerRow = [
        "Task Id",
        "File Number",
        "Date Initiated",
        "From User",
        "Assigned To",
        "Task Name",
        "Description",
        "Flow",
        "Step",
        "Due Date",
        "Priority",
        // "Locked By",
      ];

      const taskData = data.map((record) => [
        record?.task_id || "-",
        record?.file_number || "-",
        formatDate(record?.created_at,user) || "-",
        record?.created_by?.user_name || "-",
        record?.assigned_to?.user_name || "-",
        record?.task_master?.task_name || "-",
        record?.task_master?.task_description || "-",
        record?.department?.department_name || "-",
        record?.step?.step_name || "-",
        formatDueDate(record?.due_date, user),
        record?.priority || "-",
        // record?.locked_by?.user_name || "-"
      ]);

      // const filename = `task_list_${currentDate}.xlsx`;
      // const csvBuffer = await xlsxExport(taskData, headerRow, "All Task List");
      // return { stream: Buffer.from(csvBuffer), filename };

      const unixTime = Math.floor(new Date().getTime() / 1000);
      if (body.format === "csv") {
        const filename = `all_task_list_${currentDate}_${unixTime}.xlsx`;
        const csvBuffer = await xlsxExport(taskData, headerRow, "All Task List");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`)
        res.setHeader("Content-Type", "text/csv");
        return res.send(Buffer.from(csvBuffer));
      } else if (body.format === "pdf") {
        const filename = `all_task_list_${currentDate}_${unixTime}.pdf`;
        const pdfResult = await generatePDF(
          "task-report",
          "All Task List",
          headerRow,
          taskData,
           "a4"
        );
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`)
        res.setHeader("Content-Type", "application/pdf");
        return res.send(Buffer.from(pdfResult));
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
  ): Promise<{ stream: any; filename: string; }> {
    try {
      const user = req?.user;
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "file_number,task_master.task_name,task_master.task_description,task_id";

      filter_input.assigned_to = { id: user?.id }
      //Date Filter
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)));
        delete filter_input?.start_date;
        delete filter_input?.end_date;
      }

      if (filter_input?.document_start_date && filter_input?.document_end_date) {
        filter_input["folder"] = {
          created_at: Between(startOfDay(new Date(filter_input?.document_start_date)), endOfDay(new Date(filter_input?.document_end_date)))
        }
        delete filter_input?.document_start_date;
        delete filter_input?.document_end_date;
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

      if (filter_input.file_number) {
        filter_input["file_number"] = filter_input.file_number;
      }

      if (filter_input.priority) {
        filter_input["priority"] = filter_input.priority;
      }

      if (filter_input.file_type) {
        filter_input["file_type"] = filter_input.file_type;
      }

      if (filter_input.watchers) {
        filter_input["watchers"] = {
          id: filter_input.watchers,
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
        order,
        relations: ["step", "assigned_to", "department", "status", "task_master","created_by","department","locked_by","watchers"],
      };
      const data=
        await this.taskTableDbService.find(searchFilter);

      if (!data || data.length === 0) {
        throw new Error("No tasks found");
      }
      const formatType = body.format?.toLowerCase() || "csv";
      const currentDate = new Date().toISOString().split("T")[0];


      const headerRow = [
        "Task Id",
        "File Number",
        "Date Initiated",
        "From User",
        "Assigned To",
        "Task Name",
        "Description",
        "Flow",
        "Step",
        "Due Date",
        "Priority",
        // "Locked By",
      ];

      const taskData = data.map((record) => [
        record?.task_id || "-",
        record?.file_number || "-",
        formatDate(record?.created_at,user) || "-",
        record?.created_by?.user_name || "-",
        record?.assigned_to?.user_name || "-",
        record?.task_master?.task_name || "-",
        record?.task_master?.task_description || "-",
        record?.department?.department_name || "-",
        record?.step?.step_name || "-",
        formatDueDate(record?.due_date, user),
        record?.priority || "-",
        // record?.locked_by?.user_name || "-"
      ]);

      // const filename = `task_list_${currentDate}.xlsx`;
      // const csvBuffer = await xlsxExport(taskData, headerRow, "My Task List");
      // return { stream: Buffer.from(csvBuffer), filename };

      const unixTime = Math.floor(new Date().getTime() / 1000);
      if (body.format === "csv") {
        const filename = `my_task_list_${currentDate}_${unixTime}.xlsx`;
        const csvBuffer = await xlsxExport(taskData, headerRow, "All Task List");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "text/csv");
        return res.send(Buffer.from(csvBuffer));
      } else if (body.format === "pdf") {
        const pdfResult = await generatePDF(
          "task-report",
          `Task List - ${user?.account_name}`,
          headerRow,
          taskData,
          "A4"
        );
        const filename = `my_task_list_${currentDate}_${unixTime}.pdf`;
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "application/pdf");
        return res.send(Buffer.from(pdfResult));
        // return {
        //   stream: Buffer.from(pdfResult),
        //   filename: `my_task_list_${currentDate}_${unixTime}.pdf`
        // };
      }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  async getTaskCount(req, res, param: SearchInputDto, body: any) {
    const user = req?.user;
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "file_number,task_master.task_name,task_master.task_description,task_id";
      filter_input.search = param.search;

      // if (filter_input?.start_date && filter_input?.end_date) {
      //   filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)));
      //   delete filter_input?.start_date;
      //   delete filter_input?.end_date;
      // }

      // //Due date
      // if (filter_input?.due_start_date && filter_input?.end_start_date) {
      //   filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_start_date)), endOfDay(new Date(filter_input?.due_end_date)))
      // }

      // //Department
      // if (filter_input.department) {
      //   filter_input["department"] = {
      //     id: filter_input.department,
      //   };
      // }

      // if (filter_input.step) {
      //   filter_input["step"] = {
      //     id: filter_input.step,
      //   };
      // }

      // if (filter_input.assigned_to) {
      //   filter_input["assigned_to"] = {
      //     id: filter_input.assigned_to,
      //   };
      // }

      // if (filter_input.file_number) {
      //   filter_input["file_number"] = filter_input.file_number;
      // }

      // if (filter_input.priority) {
      //   filter_input["priority"] = filter_input.priority;
      // }

      // if (filter_input.status) {
      //   filter_input["status"] = {
      //     id: In(filter_input.status),
      //   };
      // }
      // if (filter_input.division) {
      //   filter_input.division = [filter_input.division]
      // } else {
      //   //If the user has access to all tasks, the task list should display only those tasks that belong to departments where the user is an admin.
      //   const division = await this.divisionDbService.find({
      //     where: { 
      //       accounts:{
      //         account:{
      //           id: user?.id
      //         },
      //         is_admin:true
      //       }, 
      //       is_active: true, 
      //       is_deleted: false
      //     },
      //     relations: ["accounts", "accounts.account"]
      //   })
      //   if(division.length) {
      //     filter_input["division"] = division.map(i=>i.id);
      //   }
      // }
      if(param.type == 'all_task') {
        const commonDivisions = await this.divisionDbService.findOne({
          where: {
              accounts: {
                  account: {id: req?.user?.id}
              },
              is_common:true,
              is_active: true,
              is_deleted: false
          },
          relations: ["accounts"],
        });
        if(!commonDivisions) {
          const adminDivisions = await this.divisionDbService.find({
            where: { 
              accounts: {
                account: { id: user?.id },
                is_admin: true
              }, 
              is_active: true, 
              is_deleted: false
            },
            relations: ["accounts", "accounts.account"]
          });
  
          if (filter_input.division) {
            const allowedDivisionIds = adminDivisions.map(d => d.id);
            if (allowedDivisionIds.includes(filter_input.division)) {
              filter_input["division"] =[filter_input.division];
            } else {
              filter_input["division"] =[];
            }
          } else {
            if (adminDivisions.length) {
              filter_input["division"] = adminDivisions.map(d => d.id);
            } else {
              filter_input["division"] = [];
            }
          }
        } else {
          
          const allDivisions = await this.divisionDbService.find({
            where: {
              is_active: true, 
              is_deleted: false
            },
            relations: ["accounts", "accounts.account"]
          });
          if (filter_input.division) {
            const allowedDivisionIds = allDivisions.map(d => d.id);
            if (allowedDivisionIds.includes(filter_input.division)) {
              filter_input["division"] =[filter_input.division];
            } else {
              filter_input["division"] =[];
            }
          } else {
            if (allDivisions.length) {
              filter_input["division"] = allDivisions.map(d => d.id);
            } else {
              filter_input["division"] = [];
            }
          }
        }
      } else {
        if (filter_input.division) {
          filter_input.division = [filter_input.division]
        }
      }

      const data = await this.taskTableDbService.getFilteredStatusCounts(filter_input,param);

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
        relations: ["watchers", "step", "task_master", "status", "linked_task","assigned_to","division","folder"]
      });
      if (!existingData) {
        throw new CustomError({ code: 11002, source: "Task" });
      }

      const findTasks = await this.taskTableDbService.find({ where: { id: In(body?.linked_task_ids), is_active: true, is_deleted: false } })

      const invalidTaskIds = body?.linked_task_ids.filter(id => !findTasks.map(i => i.id).includes(id));
      if (invalidTaskIds.length) {
        throw new Error(`Invalid Task are ${invalidTaskIds}`);
      }

      let prevLinkedTasks;
      if (existingData?.linked_task.length) {
        prevLinkedTasks = ( body?.linked_task_ids.length > 0) ?  body.linked_task_ids : existingData?.linked_task.map(i => i.id) || [];
      } else {
        prevLinkedTasks = body?.linked_task_ids
      }
      // **Validation: Prevent redundant updates to is_locked**
      if (body.is_locked !== undefined && body.is_locked === existingData.is_locked) {
        throw new CustomError({ code: body.is_locked ? 110039 : 110040, source: "Task" })
      };
      const division = await this.divisionDbService.findOne({
        where: {
          id: body.division ? body.division : existingData.division.id, is_active: true, is_deleted: false
        },
        relations: ["accounts", "accounts.account"]
      })
      let assigned_user;
      let assigned_type;
      let task_reassign_count = existingData?.task_reassign_count

      // if (body.assigned_type === AssignedType.DEPARTMENT) {
      //   assigned_user = await this.assignUserWithLeastTasks(division,existingData.folder);
      //   body.assigned_to=assigned_user;
      // }
     if (!body.assigned_type) {
        assigned_user = null;
        assigned_type = null
      }
      if (!body?.task_master && body?.task_name && body.task_description) {
        const taskMasterBody = new TaskMasterTable().bind({
          task_name: body?.task_name,
          task_description: body?.task_description,
          division: body.division,
          created_by: req?.user?.id
        });
        const taskMaster = await this.taskMasterTableDbService.save(taskMasterBody)
        body.task_master = taskMaster.id;
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_description_created",
            task_name:body?.task_name
          },  "en"
        )
        this.eventEmitter.emit("event.data.audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          audit_type: AuditType.TASK,
          color_code:audit_message["color_code"]
        });
      }
      console.log("assigned_user", assigned_user);
      const taskBind = new TaskTable().bind({
        ...existingData,
        ...body,
        id: req?.params.id,
        updated_by: req?.user?.id,
        watchers: (body.watchersId || []).map((d) => {
          return new Account().bind({ id: d })
        }),
        task_reassign_count: task_reassign_count,
        assigned_to: body?.assigned_to ? body?.assigned_to : new Account().bind({ id: assigned_user }),
        assigned_type:body?.assigned_type ? body?.assigned_type : assigned_type,
        linked_task: prevLinkedTasks && prevLinkedTasks.length ? prevLinkedTasks.map(id => new TaskTable().bind({ id })) : [],
      });
      
      const updateTask = await this.taskTableDbService.save(taskBind);
      

      const taskException = await this.exceptionDbService.findOne({
        where: { task: { id: updateTask?.id}, issue_type: IssueType.DELAYED, status: { id: existingData?.status?.id }, resolved_at: null }
      })
      if (taskException) {
        const exceptionBind = new ExceptionTable().bind({
          id: taskException.id,
          resolved_at: new Date()
        });
        await this.exceptionDbService.save(exceptionBind);
      }

      const fullTask = await this.taskTableDbService.findOne({
        where: { id: updateTask?.id },
        relations: ["assigned_to", "user", "folder", "step", "task_notes", "task_history", "department", "folder.parent", "task_master", "watchers", "linked_task", "updated_by", "division"]
      });

      // Notify watchers and assigned_to about the task edit
      if (fullTask) {
        // let notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: "task_edited", 
        //     task_id: fullTask?.task_id, 
        //     task_name: fullTask?.task_master?.task_name,
        //     updated_by: fullTask?.updated_by?.account_name
        //   }, "en"
        // )
        // const baseNotificationData = {
        //   type: notificationType.TASK,
        //   title: notify_message["subject"],
        //   content: notify_message["message"],
        //   data: { task_id: fullTask.id },
        //   created_by: req?.user?.id,
        // };

        // const notifications: Notifications[] = [];

        // if (fullTask?.assigned_to) {
        //   notifications.push(
        //     new Notifications().bind({
        //       ...baseNotificationData,
        //       user: fullTask.assigned_to.id,
        //     })
        //   );
        // }

        // if (fullTask?.watchers?.length) {
        //   notifications.push(
        //     ...fullTask.watchers.map((watcher) =>
        //       new Notifications().bind({
        //         ...baseNotificationData,
        //         user: watcher.id,
        //       })
        //     )
        //   );
        // }

        // if (notifications.length) {
        //   await this.notificationsService.createNotificationTrigger(notifications);
        // }
    
        const watcherIds = fullTask?.watchers?.map(w => w.id) || [];
        const oldAssignedId = existingData?.assigned_to?.id;
        const newAssignedId = fullTask?.assigned_to?.id;
      
        if (watcherIds.length) {
          await sendNotification({
            notifyService: this.notificationsService,
            userIds: watcherIds,
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_edited",
            taskId: fullTask?.task_id,
            taskName: fullTask?.task_master?.task_name,
            updated_by: fullTask?.updated_by?.account_name,
            taskDbId: fullTask.id
          });
        }

        // Notify assigned user if changed
        if (oldAssignedId !== newAssignedId) {
          // Notify new assigned user
          if (newAssignedId) {
            await sendNotification({
              notifyService: this.notificationsService,
              userIds: [newAssignedId],
              createdBy: req?.user?.id,
              i18nService: this.i18n,
              action: "task_assigned",
              taskId: fullTask?.task_id,
              taskName: fullTask?.task_master?.task_name,
              user: req?.user?.user_name,
              taskDbId: fullTask.id
            });
            const divisionData = await this.divisionAccountsService.find({
              where: {
                is_admin:true,
                division:{
                  id:fullTask?.division?.id
                }  
              },
              relations: ["account","division"]
            });
    
            const adminAccounts = divisionData?.map(acc => acc?.account?.id)
            
            const assignedToUser = await this.accountDbService.findOne({
              where: { id: fullTask?.assigned_to.id }
            });

            await sendNotification({
              notifyService: this.notificationsService,
              userIds: adminAccounts,
              createdBy: req?.user?.id,
              i18nService: this.i18n,
              action: "task_assigned_to_division_admin",
              taskId: fullTask?.task_id,
              taskName: fullTask?.task_master?.task_name,
              user:req?.user.user_name,
              taskDbId:fullTask.id,
              assigned_to: assignedToUser?.account_name,
              division_name: divisionData[0]?.division?.division_name
            })
          }

        } else if (newAssignedId) {
          // If assigned_to remains same, still notify them about the task edit
          await sendNotification({
            notifyService: this.notificationsService,
            userIds: [newAssignedId],
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_edited",
            taskId: fullTask?.task_id,
            taskName: fullTask?.task_master?.task_name,
            updated_by: fullTask?.updated_by?.account_name,
            taskDbId: fullTask.id
          });
        }
        
      }


      if (body?.linked_task_ids && body?.linked_task_ids.length) {
        const reverseTaskBind = await Promise.all(body?.linked_task_ids.map(async i => {
          const find_reverse_task = await this.taskTableDbService.findOne({
            where: { id: i, is_active: true, is_deleted: false },
            relations: ['linked_task']
          });
          let prevLinkedTasks;
          if (find_reverse_task?.linked_task.length) {
            prevLinkedTasks = [...find_reverse_task?.linked_task.map(i => i.id), req?.params.id]
          } else {
            prevLinkedTasks = [req?.params.id]
          }
          return new TaskTable().bind({
            id: i,
            linked_task: prevLinkedTasks.map((d) => {
              return new TaskTable().bind({ id: d });
            }),
          })
        }))
        await this.taskTableDbService.saveMultiple(reverseTaskBind)
      }
      const updatedTask = await this.taskTableDbService.findOne({
        where: { id: id, is_active: true, is_deleted: false },
        relations: ["folder", "folder.parent", "step", "step.department", "user", "assigned_to", "task_notes", "task_history", "department", "task_master", "status", "division"],
      });
      const rootFolder = await this.folderDbService.findOne({
        where: { file_number: updatedTask.folder.file_number, is_active: true, is_deleted: false, is_root: true }, relations: ["folder_type"]
      });


      function formatToLocalDateString(utcDate: string, timeZone: string): string {
        const options: Intl.DateTimeFormatOptions = {
          timeZone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        };

        const formatted = new Date(utcDate)
          .toLocaleString('en-US', options)
          .replace(",", "");

        const [mm, dd, yyyy,] = formatted.split(/[\s/]+/);
        return `${yyyy}-${mm}-${dd}`;
      }
      if (body.is_locked && (body.is_locked !== existingData.is_locked)) {
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_locked_unlocked",
            locked_or_unlocked:body.is_locked ? "Locked" : "Unlocked"
          }, "en"
        )
      //  const action= `Task <b>${body.is_locked ? "Locked" : "Unlocked"}</b>`,
        this.eventEmitter.emit("event.data.task_audit", {
          action:audit_message["message"],
          created_by: req?.user?.id,
          task: updatedTask.id,
          old_value: existingData.is_locked,
          new_value: body.is_locked,
          color_code:audit_message["color_code"]
        });
      }
      if (body?.priority &&(body.priority !== existingData.priority)) {
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_priority_updated",
           priority:body?.priority
          }, "en"
        )
        this.eventEmitter.emit("event.data.task_audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          task: updatedTask.id,
          old_value: existingData.priority,
          new_value: body?.priority,
          color_code:audit_message["color_code"]
        });
      }
      let isStatusCompleted
      let isTaskStarted
      if (body?.status && (body?.status !== existingData.status?.id)){
        const status = await this.statusDbService.findOne({
          where: { id: body?.status, is_active: true, is_deleted: false },
        })
        if(status?.name === Status.COMPLETED){
          isStatusCompleted = true;
        }
        if(status?.name === Status.IN_PROGRESS){
          isTaskStarted=true
        }
        const taskException = await this.exceptionDbService.findOne({
          where: { task: { id: updateTask?.id }, issue_type: IssueType.OVER_DUE, status: { id: existingData?.status?.id }, resolved_at: null }
        })
        if (taskException) {
          const exceptionBind = new ExceptionTable().bind({
            id: taskException.id,
            resolved_at: new Date()
          });
          await this.exceptionDbService.save(exceptionBind);
        }
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_status_updated",
            status:status.name
          }, "en"
        )
        this.eventEmitter.emit("event.data.task_audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          task: updatedTask.id,
          old_value: existingData.status?.name,
          new_value: status.name,
          code:audit_message["color_code"]
        });
      }
      if (body?.due_date && formatToLocalDateString(body?.due_date, req?.user?.time_zone) !== formatToLocalDateString(existingData.due_date, req?.user?.time_zone)) {
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_due_date_updated",
            due_date:formatDueDate(body?.due_date,req?.user?.time_zone)
          }, "en"
        )
        this.eventEmitter.emit("event.data.task_audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          task: updatedTask.id,
          old_value: formatDueDate(existingData.due_date, req?.user?.time_zone),
          new_value: formatDueDate(body?.due_date, req?.user?.time_zone),
          color_code:audit_message["color_code"]
        });
      }
      let isAssignedChanged=false
      if (body?.assigned_to && body?.assigned_to !== existingData.assigned_to?.id) {
        isAssignedChanged=true
        task_reassign_count += 1
        const assignedUser = await this.accountDbService.findOne({
          where: { id: body?.assigned_to, is_active: true, is_deleted: false },
        });
        let audit_message = await this.i18n.handleAudit(
          {
            actions: existingData.assigned_to?.user_name ? "task_reassigned" : "task_assigned",
            old_user: existingData.assigned_to?.user_name,
            new_user: assignedUser?.user_name,
          }, "en"
        )
        
        this.eventEmitter.emit("event.data.task_audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          task: updatedTask.id,
          old_value: existingData.assigned_to?.user_name,
          new_value: assignedUser?.user_name,
          color_code:audit_message["color_code"]
        });
      }
      if (body?.step && body?.step !== existingData.step.id) {
        const step = await this.stepDbService.findOne({
          where: { id: body?.step, is_active: true, is_deleted: false },
        });
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_step_updated",
            step_name:step?.step_name
          }, "en"
        )
        this.eventEmitter.emit("event.data.task_audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          task: updatedTask.id,
          old_value: existingData.step?.step_name,
          new_value: step?.step_name,
          color_code:audit_message["color_code"]
        });
      }
      if (body?.task_master && body?.task_master !== existingData.task_master?.id) {
        const taskMaster = await this.taskMasterTableDbService.findOne({
          where: { id: body?.task_master, is_active: true, is_deleted: false },
        });
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_master_updated",
            task_name:taskMaster?.task_name
          }, "en"
        )
        this.eventEmitter.emit("event.data.task_audit", {
          action: audit_message["message"],
          created_by: req?.user?.id,
          task: updatedTask.id,
          old_value: existingData?.task_master?.task_name,
          new_value: taskMaster?.task_name,
          color_code:audit_message["color_code"]
        });
      }
      if (body?.watchersId && body?.watchersId.length > 0) {
        const watchers = await this.accountDbService.find({
          where: { id: In(body?.watchersId), is_active: true, is_deleted: false },
        });
        const updatedUsernames = watchers.map((user) => user.user_name);

        const currentUsernames = existingData.watchers.map((user) => user.user_name);
        
        const updatedWatchers=watchers.map((user) => user.id);

        const currentWatchers = existingData.watchers.map((user) => user.id);

        const watchersAddedids=updatedWatchers.filter(id => !currentWatchers.includes(id))
        const watchersRemovedids=currentWatchers.filter(id => !updatedWatchers.includes(id))

        const usersAdded = updatedUsernames.filter(username => !currentUsernames.includes(username));
        const usersRemoved = currentUsernames.filter(username => !updatedUsernames.includes(username));

        if (usersAdded.length > 0) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "watchers_added",
              users:usersAdded.join(', ')
            }, "en"
          )
          this.eventEmitter.emit("event.data.task_audit", {
            action: audit_message["message"],
            created_by: req?.user?.id,
            task: updatedTask.id,
            color_code:audit_message["color_code"]
          });
        }

        if (usersRemoved.length > 0) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "watchers_removed",
              users:usersRemoved.join(', ')
            }, "en"
          )
          this.eventEmitter.emit("event.data.task_audit", {
            action: audit_message["message"],
            created_by: req?.user?.id,
            task: updatedTask.id,
            color_code:audit_message["color_code"]
          });
        }
        if (watchersAddedids.length > 0) {
          await sendNotification({
            notifyService: this.notificationsService,
            userIds: watchersAddedids,
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_watcher_added",
            taskId: fullTask?.task_id,
            taskName: fullTask?.task_master?.task_name,
            updated_by: fullTask?.updated_by?.account_name,
            taskDbId: fullTask.id
          });
        }
        
        if (watchersRemovedids.length > 0) {
          await sendNotification({
            notifyService: this.notificationsService,
            userIds: watchersRemovedids,
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_watcher_removed",
            taskId: fullTask?.task_id,
            taskName: fullTask?.task_master?.task_name,
            updated_by: fullTask?.updated_by?.account_name,
            taskDbId: fullTask.id
          });
        }

      }
      if (body?.linked_task_ids && body?.linked_task_ids.length > 0) {
        const linkedTasks = await this.taskTableDbService.find({
          where: { id: In(body?.linked_task_ids), is_active: true, is_deleted: false },
        });
        const updatedUsernames = linkedTasks.map((task) => task.task_id);
        const currentUsernames = existingData.linked_task.map((task) => task.task_id);
        const tasksAdded = updatedUsernames.filter(taskId => !currentUsernames.includes(taskId));
        const tasksRemoved = currentUsernames.filter(taskId => !updatedUsernames.includes(taskId));
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "tasks_linked",
            tasks:tasksAdded.join(", ")
          }, "en"
        )
        if (tasksAdded.length > 0) {
          this.eventEmitter.emit("event.data.task_audit", {
            action: `<b>${tasksAdded.join(", ")}</b> are linked`,
            created_by: req?.user?.id,
            task: updatedTask.id,
            color_code:audit_message["color_code"]
          });
        }
        if (tasksRemoved.length > 0) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "tasks_unlinked",
              tasks:tasksRemoved.join(", ")
            }, "en"
          )
          this.eventEmitter.emit("event.data.task_audit", {
            action: audit_message["message"],
            created_by: req?.user?.id,
            task: updatedTask.id,
            color_code:audit_message["color_code"]
          });
        }
      }
      const reassignBind=new TaskTable().bind({
        ...updateTask,
        task_reassign_count:task_reassign_count
      })

      await this.taskTableDbService.save(reassignBind)
      const existingHistory = await this.taskHistoryDbService.findOne({
        where: { task: { id: id }, is_latest: true },
      });

      const taskHistoryBind = new TaskHistory().bind({
        ...existingHistory,
        is_latest: false
      })
      const updateTaskHistory = await this.taskHistoryDbService.save(taskHistoryBind)


      const taskHistoryDetails = {
        assigned_to: updatedTask.assigned_to,
        date_initiated: toUTCDateString(updatedTask.created_at),
        document_date_captured: toUTCDateString(updatedTask.folder.created_at),
        document_type: updatedTask.folder.folder_properties?.document_type,
        document_description: updatedTask.folder.folder_properties?.document_description,
        folder_type: updatedTask.folder.parent?.folder_properties?.folder_type,
        department: updatedTask.step.department.department_name,
        status: updatedTask.status,
        priority: updatedTask.priority,
        file_number: updatedTask.file_number,
        sub_claim_number: updatedTask.sub_claim_number,
        modified_date: toUTCDateString(updatedTask.updated_at),
        document_name: updatedTask.folder.display_folder_name,
        folder_name: updatedTask.folder.parent.folder_name,
        task: updatedTask.id,
        due_date:updatedTask.due_date ? toUTCDueDateString(updatedTask.due_date): null,
        is_latest: true,
        step: updatedTask.step,
        file_type: rootFolder.folder_type?.name ? rootFolder.folder_type?.name: null,
        file_name: rootFolder ? rootFolder.insured_name : null,
        folder: updatedTask.folder.id,
        operation: body?.assigned_to ? Operation.REASSIGN 
        : body.is_locked === true ? Operation.LOCK 
        : body.is_locked === false ? Operation.UNLOCK 
        : Operation.UPDATE,
        created_by: req?.user?.id,
        task_master: updatedTask?.task_master?.id,
        end_time:isStatusCompleted ? updateTask.updated_at : null,
        start_time:isTaskStarted ? updateTask.updated_at :null,
        assigned_from:isAssignedChanged ? existingData.assigned_to : null

      }
      const taskHistory = await this.taskHistoryService.create(taskHistoryDetails)


      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "update", source: "Task" },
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
        where: { 
          id, 
          is_active: true, 
          is_deleted: false,
        },
        relations: ["folder", "step", "user", "assigned_to", "task_history", "department", "division.accounts.account", "file_type", "status", "task_master", "watchers", "linked_task"],
      });
      if(!findTask) {
        throw new CustomError({ code: 11002, source: "Task" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Task" },
            "en",
            findTask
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
          "task_master",
          "watchers",
          "task_notes",
          "task_notes.mentioned_users",
          "step",
          "assigned_to"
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
      const { task_ids, assigned_to, status, priority, due_date } = body;
      const tasks = await this.taskTableDbService.find({
        where: { id: In(task_ids) },
        relations: ["assigned_to", "user", "folder", "step", "task_notes", "task_history", "department", "folder.parent", "task_master", "watchers", "linked_task", "division"],
      });
      if (!tasks || tasks.length === 0) {
        throw new CustomError({ code: 11002, source: "Task" });
      }
      let updateTasks = []
      let taskHistory = []
      
      for (let task of tasks) {
        // console.log('task: ', task)
        let task_reassign_count = task?.task_reassign_count
        let isAssignedChanged = false;
        let old_assigned_to = task?.assigned_to?.id;
        if (body?.assigned_to && body?.assigned_to !== task.assigned_to?.id) {
          isAssignedChanged=true
          task_reassign_count += 1;
  
          const assignedUser = await this.accountDbService.findOne({
            where: { id: body?.assigned_to, is_active: true, is_deleted: false },
          });
  
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "task_reassigned",
              task_name:task.task_master.task_name,
              new_user:assignedUser?.user_name,
              old_user: task.assigned_to?.user_name
            }, "en"
          );
  
          this.eventEmitter.emit("event.data.task_audit", {
            action: audit_message["message"],
            created_by: req?.user?.id,
            task: task.id,
            old_value: task.assigned_to?.user_name,
            new_value: assignedUser?.user_name,
            color_code: audit_message["color_code"]
          });
        }
        let isUnassignedStatus = false;
        if (body?.status !== task.status?.id) {
          const status = await this.statusDbService.findOne({
            where: { id: body?.status, is_active: true, is_deleted: false },
          });
          
          if (status?.name === Status.UNASSIGNED) {
            isUnassignedStatus = true;
            
          } 
        } 
        updateTasks.push(new TaskTable().bind({
          ...task,
          status: status ? status : task.status,
          priority: priority ? priority : task.priority,
          due_date: due_date ? due_date : task.due_date,
          assigned_to: isUnassignedStatus ? null : (assigned_to ? new Account().bind({ id: assigned_to }) : task.assigned_to),
          updated_by: user?.id,
          task_reassign_count:task_reassign_count
        }));

        const taskException = await this.exceptionDbService.findOne({
          where: { task: { id: task?.id}, issue_type: IssueType.DELAYED, status: { id: task?.status?.id }, resolved_at: null }
        })
        if (taskException) {
          const exceptionBind = new ExceptionTable().bind({
            id: taskException.id,
            resolved_at: new Date()
          });
          await this.exceptionDbService.save(exceptionBind);
        }
        function formatToLocalDateString(utcDate: string, timeZone: string): string {
          const options: Intl.DateTimeFormatOptions = {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          };

          const formatted = new Date(utcDate)
            .toLocaleString('en-US', options)
            .replace(",", "");

          const [mm, dd, yyyy,] = formatted.split(/[\s/]+/);
          return `${yyyy}-${mm}-${dd}`;
        }
        if (body?.priority && body?.priority !== task.priority) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "task_priority_updated",
              priority:body?.priority
            }, "en"
          )
          this.eventEmitter.emit("event.data.task_audit", {
           
            action: audit_message["message"],
            created_by: req?.user?.id,
            task: task.id,
            old_value: task.priority,
            new_value: body?.priority,
            color_code:audit_message["color_code"]
          });
        }
        let isStatusCompleted
        let isTaskStarted
        if (body?.status !== task.status?.id) {
          const status = await this.statusDbService.findOne({
            where: { id: body?.status, is_active: true, is_deleted: false },
          })
          if(status?.name === Status.COMPLETED){
            isStatusCompleted = true;
            
          }
          if(status?.name === Status.IN_PROGRESS){
            isTaskStarted=true
          }
          const taskException = await this.exceptionDbService.findOne({
            where: { task: { id: task?.id }, issue_type: IssueType.OVER_DUE, status: { id: task?.status?.id }, resolved_at: null }
          })
        if (taskException) {
          const exceptionBind = new ExceptionTable().bind({
            id: taskException.id,
            resolved_at: new Date()
          });
          await this.exceptionDbService.save(exceptionBind);
        }
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_status_updated",
            status:status.name
          }, "en"
        )
          this.eventEmitter.emit("event.data.task_audit", {
            action: audit_message["message"],
            created_by: req?.user?.id,
            task: task.id,
            old_value: task.status?.name,
            new_value: status.name,
            color_code:audit_message["color_code"]
          });
        }
        if (body?.due_date && formatToLocalDateString(body?.due_date, req?.user?.time_zone) !== formatToLocalDateString(task.due_date, req?.user?.time_zone)) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "task_due_date_updated",
              due_date:formatDueDate(body?.due_date,req?.user?.time_zone)
            }, "en"
          )
          this.eventEmitter.emit("event.data.task_audit", {
            action: audit_message["message"],
            created_by: req?.user?.id,
            task: task.id,
            old_value: formatDueDate(task.due_date, req?.user?.time_zone),
            new_value: formatDueDate(body?.due_date, req?.user?.time_zone),
            color_code:audit_message["color_code"]
          });
        }
        // if (body?.assigned_to && body?.assigned_to !== task.assigned_to?.id) {
        //   const assignedUser = await this.accountDbService.findOne({
        //     where: { id: body?.assigned_to, is_active: true, is_deleted: false },
        //   });
        //   let audit_message = await this.i18n.handleAudit(
        //     {
        //       actions: "task_assigned",
        //       user_name:assignedUser?.user_name
        //     }, "en"
        //   )
        //   this.eventEmitter.emit("event.data.task_audit", {
        //     action: audit_message["message"],
        //     created_by: req?.user?.id,
        //     task: task.id,
        //     old_value: task.assigned_to?.user_name,
        //     new_value: assignedUser?.user_name,
        //     color_code:audit_message["color_code"]
        //   });
        // }
    
        let rootFolder
        rootFolder = await this.folderDbService.findOne({
          where: { file_number: task.file_number, is_active: true, is_deleted: false, is_root: true }, relations: ["folder_type"]
        });

        const existingHistory = await this.taskHistoryDbService.findOne({
          where: { task: { id: task.id }, is_latest: true },
        });

        taskHistory.push(new TaskHistory().bind({
          ...existingHistory,
          is_latest: false
        }))
        taskHistory.push(new TaskHistory().bind({
          assigned_to: isUnassignedStatus ? null : (assigned_to ? new Account().bind({ id: assigned_to }) : task.assigned_to),
          folder: task?.folder?.id,
          date_initiated: toUTCDateString(task?.created_at),
          document_date_captured: toUTCDateString(task?.folder?.created_at),
          document_type: task?.folder?.folder_properties?.document_type,
          document_description: task?.folder?.folder_properties?.document_description,
          folder_type: task?.folder?.parent?.folder_properties?.folder_type,
          department: task?.department?.department_name,
          status: status ? status : task?.status,
          priority: priority ? priority : task?.priority,
          file_number: task?.file_number,
          sub_claim_number: task?.sub_claim_number,
          modified_date: new Date(),
          document_name: task?.folder?.display_folder_name,
          folder_name: task?.folder?.parent?.folder_name,
          task: task?.id,
          created_by: user?.id,
          due_date: due_date ? toUTCDueDateString(due_date) : toUTCDueDateString(task?.due_date),
          is_latest: true,
          step: task?.step,
          operation: body?.assigned_to ? Operation.REASSIGN  : body.is_locked === true ? Operation.LOCK  : body.is_locked === false ? Operation.UNLOCK : Operation.UPDATE,
          task_master: task?.task_master?.id,
          start_time:isTaskStarted? task.updated_at : null,
          end_time:isStatusCompleted ? task.updated_at : null,
          assigned_from: isAssignedChanged? task?.assigned_to : null ,
          file_type: rootFolder.folder_type?.name ? rootFolder.folder_type.name: null,
          file_name: rootFolder ? rootFolder.insured_name : null,
        }))

        const watcherIds = task?.watchers?.map(w => w.id) || [];
        const notifyAssignedUserId = body?.assigned_to ? body?.assigned_to : old_assigned_to;
        const editingUser = await this.accountDbService.findOne({
          where: { id: req?.user?.id, is_active: true, is_deleted: false }
        });

        if (watcherIds.length > 0) {
          await sendNotification({
            notifyService: this.notificationsService,
            userIds: watcherIds,
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_edited",
            taskId: task?.task_id,
            taskName: task?.task_master?.task_name,
            updated_by: editingUser?.account_name,
            taskDbId: task.id
          });
        }

        if (notifyAssignedUserId !== old_assigned_to) {

          await sendNotification({
            notifyService: this.notificationsService,
            userIds: [notifyAssignedUserId],
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_assigned",
            taskId: task?.task_id,
            taskName: task?.task_master?.task_name,
            user: req?.user?.user_name,
            taskDbId: task.id
          });

          const divisionData = await this.divisionAccountsService.find({
            where: {
              is_admin:true,
              division:{
                id:task?.division?.id
              }  
            },
            relations: ["account","division"]
          });
 
          const adminAccounts = divisionData?.map(acc => acc?.account?.id)
          
          const assignedToUser = await this.accountDbService.findOne({
            where: { id: notifyAssignedUserId }
          });

          await sendNotification({
            notifyService: this.notificationsService,
            userIds: adminAccounts,
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_assigned_to_division_admin",
            taskId: task?.task_id,
            taskName: task?.task_master?.task_name,
            user:req?.user.user_name,
            taskDbId: task?.id,
            assigned_to: assignedToUser?.account_name,
            division_name: divisionData[0]?.division?.division_name
          })
        } else {
          await sendNotification({
            notifyService: this.notificationsService,
            userIds: [notifyAssignedUserId],
            createdBy: req?.user?.id,
            i18nService: this.i18n,
            action: "task_edited",
            taskId: task?.task_id,
            taskName: task?.task_master?.task_name,
            updated_by: editingUser?.account_name,
            taskDbId: task.id
          });
        }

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

  async getAllTaskList(req, res, param): Promise<any> {
    const user = req?.user;
    try {
      const { body } = req
      const pagination = PaginationMapper(param)
      const order = OrderMapper(param)
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "file_number,task_master.task_name,task_master.task_description,task_id";

      //Date Filter
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)));
        delete filter_input?.start_date;
        delete filter_input?.end_date;
      }

      //Document Date Filter
      // if (filter_input?.document_start_date && filter_input?.document_end_date) {
      //   filter_input["folder"] = {
      //     created_at: Between(startOfDay(new Date(filter_input?.document_start_date)), endOfDay(new Date(filter_input?.document_end_date)))
      //   }
      //   delete filter_input?.document_start_date;
      //   delete filter_input?.document_end_date;
      // }

      if (filter_input?.due_start_date && filter_input?.due_end_date) {
        filter_input.due_date = Between(startOfDay(new Date(filter_input?.due_start_date)), endOfDay(new Date(filter_input?.due_end_date)));
        delete filter_input?.due_start_date;
        delete filter_input?.due_end_date;
      }

      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }

      if (filter_input.file_type) {
        filter_input["file_type"] = {
          id: filter_input.file_type,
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

      // if (filter_input.division) {
      //   filter_input["division"] = {
      //     id: filter_input.division,
      //   };
      // } else {
      //   //If the user has access to all tasks, the task list should display only those tasks that belong to departments where the user is an admin.
      //   const division = await this.divisionDbService.find({
      //     where: { 
      //       accounts:{
      //         account:{
      //           id: user?.id
      //         },
      //         is_admin:true
      //       }, 
      //       is_active: true, 
      //       is_deleted: false
      //     },
      //     relations: ["accounts", "accounts.account"]
      //   })
      //   if(division.length) {
      //     filter_input["division"] = {
      //       id: In(division.map(i=>i.id)),
      //     };
      //   }
      // }
      const commonDivisions = await this.divisionDbService.findOne({
        where: {
            accounts: {
                account: {id: req?.user?.id},
                // is_admin: true
            },
            is_common:true,
            is_active: true,
            is_deleted: false
        },
        relations: ["accounts"],
      });
      if(!commonDivisions) {
        const adminDivisions = await this.divisionDbService.find({
          where: { 
            accounts: {
              account: { id: user?.id },
              is_admin: true
            }, 
            is_active: true, 
            is_deleted: false
          },
          relations: ["accounts", "accounts.account"]
        });

        if (filter_input.division) {
          const allowedDivisionIds = adminDivisions.map(d => d.id);
          if (allowedDivisionIds.includes(filter_input.division)) {
            filter_input["division"] = { id: filter_input.division };
          } else {
            filter_input["division"] = { id: In([]) };
          }
        } else {
          if (adminDivisions.length) {
            filter_input["division"] = {
              id: In(adminDivisions.map(d => d.id)),
            };
          } else {
            filter_input["division"] = { id: In([]) };
          }
        }
      } else {
        if (filter_input.division) {
          filter_input["division"] = { id: filter_input.division };
        }
      }
      
      
      

      if (filter_input.file_number) {
        filter_input["file_number"] = filter_input.file_number;
      }

      if (filter_input.priority) {
        filter_input["priority"] = filter_input.priority;
      }

      // if (filter_input.folder) {
      //   filter_input["folder"] = {
      //     id: filter_input.folder,
      //   };
      // }

      if (filter_input.assigned_to) {
        filter_input["assigned_to"] = {
          id: filter_input.assigned_to,
        };
      }

      if (filter_input.watchers) {
        filter_input["watchers"] = {
          id: In(filter_input.watchers),
        };
      }

      const filters = FilterMapper(filter_input, param)
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["folder", "file_type", "step", "user", "assigned_to", "task_notes", "task_history", "department", "status", 'division', "task_master", "watchers", "linked_task", "locked_by", "released_by", "root_id"],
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

  async taskUserDashboardCount(req, res, body): Promise<any> {
    try {
      const userId = req?.user?.id;
      const { start_date, end_date } = body || {};
  
      const active_task_count = await this.taskTableDbService.getActiveTasksCountByUser(userId, start_date, end_date);
      const critical_overdue_count = await this.taskTableDbService.getCriticalOverdueCount(userId, start_date, end_date);
      const pending_review_count = await this.taskTableDbService.getPendingReviewCount(userId, start_date, end_date);
  
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'retrived', source: 'Tasks user dashboard counts' },
          'en',
          {
            active_count: active_task_count,
            critical_overdue_count: critical_overdue_count,
            pending_review_count: pending_review_count
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, 'en'));
    }
  }

  async taskReassign(req,res,body:TaskReassignDto):Promise<any>{
    try{  
      const task=await this.taskTableDbService.findOne({where:{id:req?.params.id,is_active:true,is_deleted:false},relations:["assigned_to", "user", "folder", "step","step.department", "folder.parent", "task_master","status","folder.folder_type"]})
      if(!task){
        throw new CustomError({ code: 11002, source: "Task" });
      }
      const claimFolder = await this.folderDbService.findOne({
          where: { file_number: task.file_number, is_active: true, is_deleted: false, is_root: true }
      });

      const reassignedTask= new TaskTable().bind({
        ...task,
        id: req?.params.id,
        updated_by: req?.user?.id,
        assigned_to:new Account().bind({id:body?.assigned_to}),
        task_reassign_count:task.task_reassign_count+1 
      })
      await this.taskTableDbService.save(reassignedTask);
      const assignedToUser = await this.accountDbService.findOne({ where: { id: body.assigned_to } });

      const existingHistory = await this.taskHistoryDbService.findOne({
        where: { task: { id: task.id }, is_latest: true },
      });

      const taskHistoryBind = new TaskHistory().bind({
        ...existingHistory,
        is_latest: false
      })
      await this.taskHistoryDbService.save(taskHistoryBind)

      const taskHistoryDetails = {
        assigned_to: body?.assigned_to,
        date_initiated: task.created_at,
        document_date_captured: task?.folder.created_at,
        document_type: task?.folder.folder_properties?.document_type,
        folder_type: task?.folder.parent?.folder_properties?.folder_type,
        department: task?.step.department?.department_name,
        status: task.status.id,
        priority: task.priority,
        file_number: task.file_number,
        sub_claim_number: task.sub_claim_number,
        modified_date: task.updated_at,
        document_name: task?.folder.folder_name,
        folder_name: task?.folder?.parent?.folder_name,
        task: task.id,
        due_date: task.due_date,
        is_latest: true,
        step: task.step.id,
        file_name: claimFolder?.insured_name ? claimFolder?.insured_name : null,
        file_type: task?.folder?.folder_type?.name ? claimFolder?.folder_type?.name : null,
        operation: Operation.REASSIGN,
        folder: task?.folder.id,
        task_master: task?.task_master.id,
        created_by: req?.user?.id,
        assigned_from:task?.assigned_to.id
      }
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "task_reassigned",
          task_name:task.task_master.task_name,
          reassigned_user:assignedToUser.user_name,
          from:task?.assigned_to.user_name
        }, "en"
      )
      
      const taskHistory = await this.taskHistoryService.create(taskHistoryDetails)
      // const action = `Task ${task.task_master.task_name} reassigned to ${assignedToUser.user_name} from ${task?.assigned_to.user_name}`  
      this.eventEmitter.emit("event.data.task_audit", {
        action: audit_message["message"],
        created_by: req?.user?.id,
        task: task?.id,
        color_code:audit_message["code"]
      });
     return res.status(200).send(
      this.i18n.handleSuccess(
        { actions: "reassigned", source: "Task" },
        "en",
        { id: task.id }
      )
    );
    }catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, 'en'));
    }
    }
    
  async taskLockAndUnlock(req, res, body):Promise<any>{
    try{

      const userId = req?.user?.id;
      const task_id = body?.task_id;

      const fetchedTask = await this.taskTableDbService.findOne({
        where: { id: task_id, is_active: true, is_deleted: false },
        relations: [ "folder", "assigned_to", "locked_by","released_by","step","step.department","task_master","status","folder.parent" ]
      });

      const claimFolder = await this.folderDbService.findOne({
        where: { file_number: fetchedTask.file_number, is_active: true, is_deleted: false, is_root: true },relations:['folder_type']
      });

      if (!fetchedTask) {
        throw new CustomError({ code: 110002, source: 'Task not found' });
      }

      const isCurrentlyLocked = fetchedTask.is_locked;

      let updatedTask: any;
      let updatedFolder: any;

      if(!isCurrentlyLocked){
        // lock the task and its document
         updatedTask = new TaskTable().bind({
        id: fetchedTask.id,
        is_locked: true,
        locked_by: userId,
        released_by: null // clear release
      });

        if (fetchedTask.folder) {
          updatedFolder = new Folder().bind({
            id: fetchedTask.folder.id,
            is_locked: true,
            locked_by: userId,
            released_by: null
          });
          await this.folderDbService.save(updatedFolder);
        }

      } else {
        if (fetchedTask.locked_by?.id !== userId) {
          throw new CustomError({ code: 110050 });
        }
  
        updatedTask = new TaskTable().bind({
          id: fetchedTask.id,
          is_locked: false,
          locked_by: null,
          released_by: userId
        });

        if (fetchedTask.folder) {
          updatedFolder = new Folder().bind({
            id: fetchedTask.folder.id,
            is_locked: false,
            locked_by: null,
            released_by: userId
          });
          await this.folderDbService.save(updatedFolder);
        }

      }
      await this.taskTableDbService.save(updatedTask);

      const existingHistory = await this.taskHistoryDbService.findOne({
        where: { task: { id: fetchedTask.id }, is_latest: true },
      });

      const taskHistoryBind = new TaskHistory().bind({
        ...existingHistory,
        is_latest: false
      })
      await this.taskHistoryDbService.save(taskHistoryBind)
      
      const taskHistoryDetails = {
        assigned_to: fetchedTask?.assigned_to,
        date_initiated: toUTCDateString(fetchedTask?.created_at),
        document_date_captured: toUTCDateString(fetchedTask?.folder?.created_at),
        document_type: fetchedTask?.folder?.folder_properties?.document_type,
        document_description: fetchedTask?.folder?.folder_properties?.document_description,
        folder_type: fetchedTask?.folder.parent?.folder_properties?.folder_type,
        department: fetchedTask?.step.department?.department_name,
        status: fetchedTask?.status?.id,
        priority: fetchedTask?.priority,
        file_number: fetchedTask?.file_number,
        sub_claim_number: fetchedTask?.sub_claim_number,
        modified_date: toUTCDateString(fetchedTask?.updated_at),
        document_name: fetchedTask?.folder?.display_folder_name,
        folder_name: fetchedTask?.folder?.parent?.folder_name,
        task: fetchedTask?.id,
        due_date: toUTCDateString(fetchedTask?.due_date),
        is_latest: true,
        step: fetchedTask?.step?.id,
        file_name: claimFolder?.insured_name ? claimFolder?.insured_name : null,
        file_type: claimFolder?.folder_type?.name ? claimFolder?.folder_type?.name : null,
        operation: isCurrentlyLocked ? Operation.UNLOCK : Operation.LOCK,
        folder: fetchedTask?.folder?.id,
        task_master: fetchedTask?.task_master?.id,
        created_by: req?.user?.id,
        assigned_from:fetchedTask?.assigned_to?.id
      }

      const taskHistory = await this.taskHistoryService.create(taskHistoryDetails)

      return res.status(200).send({
        success: true,
        message: isCurrentlyLocked ? 'Task unlocked successfully' : 'Task locked successfully',
      });

    }catch(e){
      console.log('error:--- ', e)
      return res.status(400).send(this.i18n.handleError(e?.message,"en"));
    }
  }

  async killTask(req,res):Promise<any>{
    try{
    const task= await this.taskTableDbService.findOne(
      {where:{id:req?.params?.id,is_active:true,is_deleted:false},
      relations:["task_master","watchers","assigned_to","linked_task","linked_task.status"]
    });

    const hasIncompleteLinkedTask = task?.linked_task?.some(linked => 
      linked.is_active && 
      !linked.is_deleted &&
      linked.status?.name !== Status.COMPLETED
    );

    if (hasIncompleteLinkedTask) {
      throw new CustomError({
        code: 110053,
        source: "Task"
      })
    }
    
    const TaskBind=new TaskTable().bind({
           id:task.id,
           is_active:false,
           is_deleted:true
    })
    
    await this.taskTableDbService.save(TaskBind)
    

   await sendNotification({
      notifyService: this.notificationsService,
      userIds: task?.assigned_to?.id ? [task?.assigned_to?.id] : [],
      createdBy: req?.user?.id,
      i18nService: this.i18n,
      action: "task_deleted",
      taskId: task?.task_id,
      taskName: task?.task_master?.task_name,
      taskDbId:task.id
    });
    

    return res.status(200).send(
      this.i18n.handleSuccess(
        {actions:"deleted",source:"Task"},
        "en",
        {id:task.id}
      )
    )
  }catch(e){
    return res.status(400).send(this.i18n.handleError(e?.message, 'en'));
  }
   
  }


  async returnToCreator(req,res):Promise<any>{
    try{
     const {params}=req
     const task=await this.taskTableDbService.findOne({where:{id:params.id,is_active:true,is_deleted:false},relations:["user","task_master","assigned_to"]})
     const assignedUser = await this.accountDbService.findOne({
       where: { id: task.user.id, is_active: true, is_deleted: false },
     });

     if(task.assigned_to.id===assignedUser.id){
      throw new CustomError({ code: 110055,source:"Task"});
     }

     let task_reassign_count = task?.task_reassign_count
     task_reassign_count += 1;

     let audit_message = await this.i18n.handleAudit(
       {
         actions: "task_reassigned",
         task_name:task.task_master.task_name,
         reassigned_user:assignedUser.user_name,
         from: task?.assigned_to.user_name
       }, "en"
     );

     this.eventEmitter.emit("event.data.task_audit", {
      action: audit_message["message"],
      created_by: req?.user?.id,
      task: task.id,
      old_value: task.assigned_to?.user_name,
      new_value: assignedUser?.user_name,
      color_code: audit_message["color_code"]
    });
    
     const taskBind=await new TaskTable().bind({
       ...task,
       assigned_to:task.user.id,
       task_reassign_count:task_reassign_count,
       updated_by:req.user.id
     })

     await this.taskTableDbService.save(taskBind)

    const updatedTask = await this.taskTableDbService.findOne({
      where: { id: params.id, is_active: true, is_deleted: false },
      relations: ["folder", "folder.parent", "step", "step.department", "user", "assigned_to", "department", "task_master", "status", "division"],
    });
    const existingHistory = await this.taskHistoryDbService.findOne({
      where: { task: { id: params.id }, is_latest: true },
    });

    const rootFolder = await this.folderDbService.findOne({
      where: { file_number: task.file_number, is_active: true, is_deleted: false, is_root: true }, relations: ["folder_type"]
    });

    const taskHistoryBind = new TaskHistory().bind({
      ...existingHistory,
      is_latest: false
    })
    const updateTaskHistory = await this.taskHistoryDbService.save(taskHistoryBind)

    const taskHistoryDetails = {
      assigned_to: updatedTask.assigned_to,
      date_initiated: toUTCDateString(updatedTask.created_at),
      document_date_captured: toUTCDateString(updatedTask.folder.created_at),
      document_type: updatedTask.folder.folder_properties?.document_type,
      document_description: updatedTask.folder.folder_properties?.document_description,
      folder_type: updatedTask.folder.parent?.folder_properties?.folder_type,
      department: updatedTask.step.department.department_name,
      status: updatedTask.status,
      priority: updatedTask.priority,
      file_number: updatedTask.file_number,
      sub_claim_number: updatedTask.sub_claim_number,
      modified_date: toUTCDateString(updatedTask.updated_at),
      document_name: updatedTask.folder.folder_name,
      folder_name: updatedTask.folder.parent.folder_name,
      task: updatedTask.id,
      due_date:updatedTask.due_date ? toUTCDateString(updatedTask.due_date): null,
      is_latest: true,
      step: updatedTask.step,
      file_type: rootFolder.folder_type?.name ? rootFolder.folder_type?.name: null,
      file_name: rootFolder ? rootFolder.insured_name : null,
      folder: updatedTask.folder.id,
      operation: Operation.REASSIGN,
      created_by: req?.user?.id,
      task_master: updatedTask?.task_master?.id,
      
    }
    const taskHistory = await this.taskHistoryService.create(taskHistoryDetails)

    return res.status(200).send(
      this.i18n.handleSuccess(
        {actions:"returned_to_Creator",source:"Task"},
        "en",
        {id:task.id}
      )
    )
    
  }catch(e){
    return res.status(400).send(this.i18n.handleError(e?.message,"en"));
  }

}

}
