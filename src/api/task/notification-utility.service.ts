// notification.util.ts
// import { notificationType } from "../../utility/constants.utils";

import { Notifications, notificationType } from "src/common/entities/notifications.entity";

export async function sendNotification(options: {
  type?: notificationType.TASK,
  notifyService: any,
  userIds: string[],
  createdBy: number,
  i18nService: any,
  action: string,
  taskId: string,
  taskName: string,
  user?:string,
  updated_by?:string,
  assigned_to?:string,
  due_date?:string,
  taskDbId:string,
  note_id?:string,
  mentioned_by?:string
}) {
  const {
    type = notificationType.TASK,
    notifyService,
    userIds,
    createdBy,
    i18nService,
    action,
    taskId,
    taskName,
    user,
    updated_by,
    assigned_to,
    due_date,
    taskDbId,
    note_id,
    mentioned_by

  } = options;

  // Generate message using i18n
  const notify_message = await i18nService.handleNotify(
    {
      actions: action,
      task_id: taskId,
      task_name: taskName,
      user:user,
      updated_by:updated_by,
      assigned_to:assigned_to,
      due_date:due_date,
      mentioned_by:mentioned_by

    },
    "en"
  );
  console.log("notify_message",notify_message);
  

  const notificationContent = { 
    type,
    title: notify_message["subject"],
    content: notify_message["message"],
    data: { 
        task_id: taskDbId,
        ...(note_id ? { note_id: note_id } : {}),
     },
  };
  console.log(notificationContent);
  

  // Create notification entities
  const notifications = userIds.map((id) =>
    new Notifications().bind({
      ...notificationContent,
      user: id,
      created_by: createdBy,
    })
  );
  console.log("notifications",notifications);
  

  // Trigger the notifications
  await notifyService.createNotificationTrigger(notifications);
}
