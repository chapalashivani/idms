import { Injectable } from "@nestjs/common";
import { TaskNotesDbService } from "src/common/db-services/task-notes.db-service";
import { TaskNotes } from "src/common/entities/task-notes.entity";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { EditTaskNotesDto, TaskNotesDTO } from "./dto/task-notes.dto";
import { plainToInstance } from "class-transformer";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { AuditType } from "src/common/entities/audit.entity";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { TaskNotesResponseDto } from "./types/task-notesResponse.type";
import { Account } from "src/common/entities/account.entity";
import { Notifications, notificationType } from "src/common/entities/notifications.entity";
import { NotificationsService } from "../notifications/notifications.service";
import { sendNotification } from "../../utility/notification-utility.service";


@Injectable()
export class TaskNotesService {
  constructor(
    private readonly taskNotesDbService:TaskNotesDbService,
    private readonly i18n: I18nIdmsService,
    private readonly departmentsDbService: DepartmentDbService,
    private readonly taskDbService:TaskTableDbService,
    private eventEmitter: EventEmitter2,
    private readonly notificationsService: NotificationsService
  ) {}

  async createTaskNotes(req, res,body:TaskNotesDTO): Promise<any> {
    try {
      const task = await this.taskDbService.findOne({where:{id:body?.task},relations:["folder", "task_master", "assigned_to", "watchers"]})
      
      if(!task){
        throw new CustomError({ code: 11002, source: "Task" });
      }
      const taskNotesBind = new TaskNotes().bind({
        ...body,
        created_by: req?.user?.id,
        mentioned_users: (body?.mentioned_users ?? []).map(id => new Account().bind({ id })),
      });
      const createTaskNotes = await this.taskNotesDbService.save(taskNotesBind);

      if (body?.mentioned_users?.length) {
        // const notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: "task_note_mentioned",
        //     task_id: task?.task_id,
        //     task_name: task?.task_master?.task_name,
        //     mentioned_by: req?.user?.account_name
        //   },
        //   "en"
        // );
  
        // const notifications = body.mentioned_users.map(userId =>
        //   new Notifications().bind({
        //     type: notificationType.TASK,
        //     title: notify_message["subject"],
        //     content: notify_message["message"],
        //     data: {
        //       task_id: task.id,
        //       note_id: createTaskNotes?.id
        //     },
        //     user: userId,
        //     created_by: req?.user?.id,
        //   })
        // );
  
        // await this.notificationsService.createNotificationTrigger(notifications);
           await sendNotification({
                  notifyService: this.notificationsService,
                  userIds:body.mentioned_users,
                  createdBy: req?.user?.id,
                  i18nService: this.i18n,
                  action: "task_note_mentioned",
                  taskId: task.task_id,
                  taskName: task.task_master?.task_name,
                  assigned_to: task.assigned_to?.account_name,
                  taskDbId:task.id,
                  note_id: createTaskNotes?.id,
                  mentioned_by: req?.user?.account_name

                });
      }



      if (task?.assigned_to) {
        // const notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: "task_note_created_assigned",
        //     task_id: task?.task_id,
        //     task_name: task?.task_master?.task_name,
        //   },
        //   "en"
        // );
  
        // const notification = new Notifications().bind({
        //   type: notificationType.TASK,
        //   title: notify_message["subject"],
        //   content: notify_message["message"],
        //   data: {
        //     task_id: task.id,
        //     note_id: createTaskNotes?.id,
        //   },
        //   user: task.assigned_to.id,
        //   created_by: req?.user?.id,
        // });
  
        // await this.notificationsService.createNotificationTrigger([notification]);
        await sendNotification({
          notifyService: this.notificationsService,
          userIds:[task.assigned_to?.id],
          createdBy: req?.user?.id,
          i18nService: this.i18n,
          action: "task_note_created_assigned",
          taskId: task.task_id,
          taskName: task.task_master?.task_name,
          taskDbId:task.id,
          note_id: createTaskNotes?.id,
        });
      }

      if (task?.watchers?.length) {
        // const notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: "task_note_created_watcher",
        //     task_id: task?.task_id,
        //     task_name: task?.task_master?.task_name,
        //   },
        //   "en"
        // );
  
        // const watcherNotifications = task.watchers.map((watcher) =>
        //   new Notifications().bind({
        //     type: notificationType.TASK,
        //     title: notify_message["subject"],
        //     content: notify_message["message"],
        //     data: {
        //       task_id: task.id,
        //       note_id: createTaskNotes?.id,
        //     },
        //     user: watcher.id,
        //     created_by: req?.user?.id,
        //   })
        // );
  
        // await this.notificationsService.createNotificationTrigger(watcherNotifications);
        await sendNotification({
          notifyService: this.notificationsService,
          userIds:task.watchers.map((i=>i.id)),
          createdBy: req?.user?.id,
          i18nService: this.i18n,
          action: "task_note_created_watcher",
          taskId: task.task_id,
          taskName: task.task_master?.task_name,
          taskDbId:task.id,
          note_id: createTaskNotes?.id,
        });
      }
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "task_note_created",
          folder_name:task?.folder?.display_folder_name
        }, "en"
      )

      // const action = `<b>Task note created</b> for <b>${task?.folder?.folder_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: AuditType.TASK,
        folder: task?.folder,
        file_number:task?.folder?.file_number,
        folder_name:  task?.folder?.display_folder_name,
        color_code:audit_message["color_code"]
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "create", source: 'Task Notes' }, "en", {
            id: createTaskNotes?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
  }

 async listTaskNotes(req, res,param: SearchInputDto,body:any): Promise<any> {
  try {
    const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.is_active = true;

      if(filter_input.task) {
        filter_input.task = {
          id:filter_input.task
        }
      }
      // filter_input.search_by = "step_name";
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by","task", "created_by", "mentioned_users",],
      }
      const [data, total] =
        await this.taskNotesDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(
        TaskNotesResponseDto,
        data,
        {
          excludeExtraneousValues: true,
        }
      );
      const send_data = { data: transformedData, total, pagination };
   
    return res.status(200).send(
      this.i18n.handleSuccess({ actions: "retrived", source: 'Task Notes' },
       "en",  PaginationResponse(send_data)));
  } catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}

 async edit(req, res,body:EditTaskNotesDto): Promise<any> {
  try {
    const task = await this.taskDbService.findOne({ where: {id: body.task},relations:["folder","created_by", "assigned_to", "watchers", "task_master"] });
    const findTaskNotes = await this.taskNotesDbService.findOne({
      where: { id: req?.params.id, is_active: true },relations:["created_by"]
    });
    if (!findTaskNotes) {
      throw new CustomError({ code: 11002, source: "Task note" });
    }

    if (findTaskNotes?.created_by.id !== req?.user?.id) {
      throw new CustomError({ code: 110038,source:"Task note" });
    }

    const previousMentionedIds = findTaskNotes.mentioned_users?.map(u => u.id) || [];
    const currentMentionedIds = (body?.mentioned_users ?? []);
    const newlyMentionedIds = currentMentionedIds.filter(id => !previousMentionedIds.includes(id));
    console.log("newlyMentionedIds",newlyMentionedIds);
    

    let TaskNotesBind = await new TaskNotes().bind({
      ...body,
      id: req?.params.id,
      created_by: req?.user?.id,
      mentioned_users: (body?.mentioned_users ?? []).map(id => new Account().bind({ id })),
    });
    const updateTaskNote = await this.taskNotesDbService.save(TaskNotesBind);

    if (newlyMentionedIds.length) {
      // const notify_message = await this.i18n.handleNotify(
      //   {
      //     actions: "task_note_mentioned",
      //     task_id: task?.task_id,
      //     task_name: task?.task_master?.task_name,
      //   },
      //   "en"
      // );

      // const notifications = newlyMentionedIds.map(userId =>
      //   new Notifications().bind({
      //     type: notificationType.TASK,
      //     title: notify_message["subject"],
      //     content: notify_message["message"],
      //     data: {
      //       task_id: task?.id,
      //       note_id: updateTaskNote?.id,
      //     },
      //     user: userId,
      //     created_by: req?.user?.id,
      //   })
      // );

      // await this.notificationsService.createNotificationTrigger(notifications);
      await sendNotification({
        notifyService: this.notificationsService,
        userIds:newlyMentionedIds,
        createdBy: req?.user?.id,
        i18nService: this.i18n,
        action: "task_note_mentioned",
        taskId: task.task_id,
        taskName: task.task_master?.task_name,
        taskDbId:task.id,
        note_id: updateTaskNote?.id,
      });
    }

    if (task?.assigned_to) {
      // const notify_message = await this.i18n.handleNotify(
      //   {
      //     actions: "task_note_edited_assigned",
      //     task_id: task?.task_id,
      //     task_name: task?.task_master?.task_name,
      //   },
      //   "en"
      // );

      // const notification = new Notifications().bind({
      //   type: notificationType.TASK,
      //   title: notify_message["subject"],
      //   content: notify_message["message"],
      //   data: {
      //     task_id: task.id,
      //     note_id: updateTaskNote?.id,
      //   },
      //   user: task.assigned_to.id,
      //   created_by: req?.user?.id,
      // });

      // await this.notificationsService.createNotificationTrigger([notification]);
      await sendNotification({
        notifyService: this.notificationsService,
        userIds:[task.assigned_to.id],
        createdBy: req?.user?.id,
        i18nService: this.i18n,
        action: "task_note_edited_assigned",
        taskId: task.task_id,
        taskName: task.task_master?.task_name,
        taskDbId:task.id,
        note_id: updateTaskNote?.id,
      });
    }

    if (task?.watchers?.length) {
      // const notify_message = await this.i18n.handleNotify(
      //   {
      //     actions: "task_note_edited_watcher",
      //     task_id: task?.task_id,
      //     task_name: task?.task_master?.task_name,
      //   },
      //   "en"
      // );

      // const watcherNotifications = task.watchers.map((watcher) =>
      //   new Notifications().bind({
      //     type: notificationType.TASK,
      //     title: notify_message["subject"],
      //     content: notify_message["message"],
      //     data: {
      //       task_id: task.id,
      //       note_id: updateTaskNote?.id,
      //     },
      //     user: watcher.id,
      //     created_by: req?.user?.id,
      //   })
      // );

      // await this.notificationsService.createNotificationTrigger(watcherNotifications);
      await sendNotification({
        notifyService: this.notificationsService,
        userIds:[task.assigned_to.id],
        createdBy: req?.user?.id,
        i18nService: this.i18n,
        action: "task_note_edited_watcher",
        taskId: task.task_id,
        taskName: task.task_master?.task_name,
        taskDbId:task.id,
        note_id: updateTaskNote?.id,
      });
    }
    let audit_message = await this.i18n.handleAudit(
      {
        actions: "task_note_edited",
        folder_name:task?.folder?.display_folder_name
      }, "en"
    )


    // const action = `<b>Task note is edited</b> in ${task?.folder?.folder_name}`;
    this.eventEmitter.emit("event.data.audit", {
      action: audit_message["message"],
      created_by: req?.user?.id,
      audit_type: AuditType.TASK,
      folder: task?.folder,
      file_number:task?.folder?.file_number,
      folder_name: task?.folder?.display_folder_name,
      color_code:audit_message["color_code"]
    });
    return res.status(200).send(
      this.i18n.handleSuccess(
        { actions: "update", source: "Task note" },
        "en",
        {
          id: updateTaskNote?.id,
        }
      )
    );
  } catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}

async getTaskNote(req, res): Promise<any> {
  try {
    const findTaskNote = await this.taskNotesDbService.findOne({
      where: { id: req?.params.id, is_active: true },
      relations: ["created_by","task"],
    });
    return res
      .status(200)
      .send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Task note" },
          "en",
          plainToInstance(TaskNotesResponseDto, findTaskNote, {
            excludeExtraneousValues: true,
          }),
        )
      );
  } catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}

async deleteTaskNotes(req, res): Promise<any> {
  try {
    const taskNoteId = req?.params.id;
    const findTaskNotes = await this.taskNotesDbService.findOne({
      where: { id: taskNoteId },
      relations: ["task","task.folder","created_by"]
    });

    if (!findTaskNotes) {
      throw new CustomError({ code: 11002, source: "Folder note" });
    }

    if (findTaskNotes?.created_by.id !== req?.user?.id) {
      throw new CustomError({ code: 110051,source:"Task note" });
    }

    const deletedTaskNote = await this.taskNotesDbService.save(
      new TaskNotes().bind({
        ...findTaskNotes,
        is_deleted: true,
        is_active: false,
        deleted_at: new Date(),
        deleted_by: req?.user?.id,
      })
    );
      let audit_message = await this.i18n.handleAudit(
      {
        actions: "task_note_deleted",
        folder_name:findTaskNotes?.task?.folder?.display_folder_name
      }, "en"
    )

    // const action = `<b>Task note deleted</b> in <b>${findTaskNotes?.task?.folder?.folder_name}</b>`;
    this.eventEmitter.emit("event.data.audit", {
      action: audit_message["message"],
      created_by: req?.user?.id,
      audit_type: AuditType.TASK,
      folder: findTaskNotes?.task.folder,
      file_number:findTaskNotes?.task?.folder?.file_number,
      folder_name: findTaskNotes?.task?.folder?.display_folder_name,
      color_code:audit_message["color_code"]
    });
    return res.status(200).send(
      this.i18n.handleSuccess(
        { actions: "deleted", source: "Task note" },
        "en",
        {
          id: deletedTaskNote?.id,
        }
      )
    );
  }
   catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}


}