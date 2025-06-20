import { Injectable } from "@nestjs/common";
import { NotificationsService } from "../notifications/notifications.service";
import { I18nService } from "nestjs-i18n";
import { Cron } from "@nestjs/schedule";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { LessThan, Not } from "typeorm";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { Notifications, notificationType } from "src/common/entities/notifications.entity";


@Injectable()
export class CronService {

  constructor(
    private readonly taskDbService: TaskTableDbService,
    private readonly notificationsService: NotificationsService,
    private readonly i18n: I18nIdmsService,
  ) {}

  @Cron('0 0 * * *')
  async checkOverdueTasks(){

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueTasks = await this.taskDbService.getOverDueTasks();

    for (const task of overdueTasks) {
      if (task.assigned_to) {
        const notify_message = await this.i18n.handleNotify(
          {
            actions: 'task_overdue_assigned',
            task_id: task.task_id,
            task_name: task.task_master?.task_name,
          },
          'en',
        );

        const notification = new Notifications().bind({
          type: notificationType.TASK,
          title: notify_message["subject"],
          content: notify_message["message"],
          data: {
            task_id: task.id,
          },
          user: task.assigned_to.id,
          created_by: 'd6c4f3a9-6bd5-442b-808c-cb559350b4fc', // system user
        });

        await this.notificationsService.createNotificationTrigger([notification]);
      }

      if (task.watchers?.length) {
        const notify_message = await this.i18n.handleNotify(
          {
            actions: 'task_overdue_watcher',
            task_id: task.task_id,
            task_name: task.task_master?.task_name,
            assigned_to: task.assigned_to.account_name
          },
          'en',
        );

        const notifications = task.watchers.map((watcher) =>
          new Notifications().bind({
            type: notificationType.TASK,
            title: notify_message["subject"],
            content: notify_message["message"],
            data: {
              task_id: task.id,
            },
            user: watcher.id,
            created_by: 'd6c4f3a9-6bd5-442b-808c-cb559350b4fc',
          }),
        );

        await this.notificationsService.createNotificationTrigger(notifications);
      }
    }


  }

}