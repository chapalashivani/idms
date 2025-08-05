import { Injectable } from "@nestjs/common";
import { NotificationsService } from "../notifications/notifications.service";
import { I18nService } from "nestjs-i18n";
import { Cron } from "@nestjs/schedule";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { In, LessThan, Not } from "typeorm";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import {
  Notifications,
  notificationType,
} from "src/common/entities/notifications.entity";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { ExceptionDbService } from "src/common/db-services/exception.db-service";
import { ExceptionType, IssueType } from "src/common/entities/exception.entity";
import { AuditType } from "src/common/entities/audit.entity";
import { Status } from "src/utility/constants.utils";
import { sendNotification } from "../../utility/notification-utility.service";

@Injectable()
export class CronService {

  constructor(
    private readonly taskDbService: TaskTableDbService,
    private readonly notificationsService: NotificationsService,
    private readonly i18n: I18nIdmsService,
    private readonly accountDbService: AccountDbService,
    private readonly exceptionDbService: ExceptionDbService,
    private eventEmitter: EventEmitter2
  ) {}

  async getAdminAccount(){

    const superAdminAccount = await this.accountDbService.findOne({ where: { account_name: 'superadmin'} });

    return superAdminAccount;

  }

  @Cron('0 0 * * *')
  async checkOverdueTasks(){

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueTasks = await this.taskDbService.getOverDueTasks();

    const superAdminAccount = await this.getAdminAccount();

    for (const task of overdueTasks) {
      if (task.assigned_to) {
        // const notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: 'task_overdue_assigned',
        //     task_id: task.task_id,
        //     task_name: task.task_master?.task_name,
        //   },
        //   'en',
        // );

        // const notification = new Notifications().bind({
        //   type: notificationType.TASK,
        //   title: notify_message["subject"],
        //   content: notify_message["message"],
        //   data: {
        //     task_id: task.id,
        //   },
        //   user: task.assigned_to.id,
        //   created_by: superAdminAccount.id, // system user
        // });

        // await this.notificationsService.createNotificationTrigger([notification]);
         await sendNotification({
                  notifyService: this.notificationsService,
                  userIds:[task.assigned_to.id],
                  createdBy: superAdminAccount.id,
                  i18nService: this.i18n,
                  action: "task_overdue_assigned",
                  taskId: task.task_id,
                  taskName: task.task_master?.task_name,
                  taskDbId:task.id
          });
      }

      if (task.watchers?.length) {
        // const notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: 'task_overdue_watcher',
        //     task_id: task.task_id,
        //     task_name: task.task_master?.task_name,
        //     assigned_to: task.assigned_to.account_name
        //   },
        //   'en',
        // );

        // const notifications = task.watchers.map((watcher) =>
        //   new Notifications().bind({
        //     type: notificationType.TASK,
        //     title: notify_message["subject"],
        //     content: notify_message["message"],
        //     data: {
        //       task_id: task.id,
        //     },
        //     user: watcher.id,
        //     created_by: superAdminAccount.id,
        //   }),
        // );

        // await this.notificationsService.createNotificationTrigger(notifications);
        await sendNotification({
          notifyService: this.notificationsService,
          userIds:task.watchers.map(w => (w.id)),
          createdBy: superAdminAccount.id,
          i18nService: this.i18n,
          action: "task_overdue_watcher",
          taskId: task.task_id,
          taskName: task.task_master?.task_name,
          assigned_to: task?.assigned_to?.account_name ? task?.assigned_to?.account_name : 'none',
          taskDbId:task.id
        });
      }
      const existingException = await this.exceptionDbService.findOne({
        where: {
          task_id: task.task_id,
          issue_type: IssueType.OVER_DUE,
          is_deadline_missed: true,
          status: {id: task?.status?.id}
        },
      });
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "task_overdue",
        }, "en"
      )
  
      if (!existingException) {
        const action = "Task is overdue";
        this.eventEmitter.emit("event.data.exception", {
          description: action,
          issue_type: IssueType.OVER_DUE,
          assigned_to: task.assigned_to?.id,
          is_deadline_missed: true,
          document_name: task?.folder?.folder_name,
          status: task?.status?.id,
          task_id: task?.task_id,
          task: task?.id,
          folder: task?.folder?.id,
          type: ExceptionType.TASK
        });
        this.eventEmitter.emit('event.data.audit', {
          action: audit_message["message"],
          audit_type: AuditType.TASK,
          folder: task?.folder?.id,
          folder_name: task?.folder?.display_folder_name,
          color_code:audit_message["color_code"]
        });
      }
    }
  }

  @Cron("0 0 * * *")
  async checkDelayedTasks() {
    const eightHoursAgo = new Date(Date.now() - 8 * 60 * 60 * 1000);

    const delayedTasks = await this.taskDbService.find({
      where: {
        updated_at: LessThan(eightHoursAgo),
        status: {
          name: In([Status.UNASSIGNED, Status.TODO, Status.IN_PROGRESS, Status.IN_REVIEW]),
        },
      },
      relations: ["status", "folder", "assigned_to"],
    });

    if (delayedTasks.length > 0) {
      for (const task of delayedTasks) {
        const existingException = await this.exceptionDbService.findOne({
          where: {
            task_id: task.task_id,
            issue_type: IssueType.DELAYED,
            is_deadline_missed: true,
            status: { id: task?.status?.id }
          },
        });
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "task_delayed",
          }, "en"
        )
    
     
        if (!existingException) {
          const action = "Task is delayed";
          this.eventEmitter.emit("event.data.exception", {
            description: action,
            issue_type: IssueType.DELAYED,
            assigned_to: task.assigned_to?.id,
            is_deadline_missed: true,
            document_name: task?.folder?.folder_name,
            status: task?.status?.id,
            task_id: task?.task_id,
            task: task?.id,
            folder: task?.folder?.id,
            type: ExceptionType.TASK
          });
          this.eventEmitter.emit('event.data.audit', {
            action: audit_message["message"],
            audit_type: AuditType.TASK,
            folder: task?.folder?.id,
            folder_name: task?.folder?.display_folder_name,
            color_code:audit_message["color_code"]
          });
        }
      }
    }
  }

  @Cron("0 0 * * *")
  async checkDueSoonTasks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueSoonTasks = await this.taskDbService.getDueSoonTasks();
    const superAdminAccount = await this.getAdminAccount();

    for (const task of dueSoonTasks){
      const due_date = new Date(task.due_date)
      if(task.assigned_to){

        // const notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: 'task_duedate_assigned',
        //     task_id: task.task_id,
        //     task_name: task.task_master?.task_name,
        //     due_date: due_date
        //   },
        //   'en',
        // );

        // const notification = new Notifications().bind({
        //   type: notificationType.TASK,
        //   title: notify_message["subject"],
        //   content: notify_message["message"],
        //   data: {
        //     task_id: task.id,
        //   },
        //   user: task.assigned_to.id,
        //   created_by: superAdminAccount.id, // system user
        // });

        // await this.notificationsService.createNotificationTrigger([notification]);
        
        await sendNotification({
          notifyService: this.notificationsService,
          userIds:[task.assigned_to.id],
          createdBy: superAdminAccount.id,
          i18nService: this.i18n,
          action: "task_duedate_assigned",
          taskId: task.task_id,
          taskName: task.task_master?.task_name,
          assigned_to: task?.assigned_to?.account_name,
          due_date:due_date,
          taskDbId:task.id
        });
        

      }

      if(task.watchers?.length){

        // const notify_message = await this.i18n.handleNotify(
        //   {
        //     actions: 'task_duedate_watcher',
        //     task_id: task.task_id,
        //     task_name: task.task_master?.task_name,
        //     assigned_to: task.assigned_to.account_name,
        //     due_date: due_date
        //   },
        //   'en',
        // );

        // const notifications = task.watchers.map((watcher) =>
        //   new Notifications().bind({
        //     type: notificationType.TASK,
        //     title: notify_message["subject"],
        //     content: notify_message["message"],
        //     data: {
        //       task_id: task.id,
        //     },
        //     user: watcher.id,
        //     created_by: superAdminAccount.id,
        //   }),
        // );

        // await this.notificationsService.createNotificationTrigger(notifications);
        await sendNotification({
          notifyService: this.notificationsService,
          userIds:task.watchers.map((w)=>w.id),
          createdBy: superAdminAccount.id,
          i18nService: this.i18n,
          action: "task_duedate_watcher",
          taskId: task.task_id,
          taskName: task.task_master?.task_name,
          assigned_to: task?.assigned_to?.account_name ? task?.assigned_to?.account_name : 'none',
          due_date:due_date,
          taskDbId:task.id
        });

      }
    }

  }

}