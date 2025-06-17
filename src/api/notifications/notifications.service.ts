import { Injectable } from "@nestjs/common";
import { NotificationsDbService } from "src/common/db-services/notifications.db-service";
import { SocketService } from "../socket/socket.service";
import { SocketGateway } from "../socket/socket.gateway";
import { CreateNotificationDto } from "./dto/notifications.dto";
import { NotificationsDb } from "src/common/entities/notifications.entity";


@Injectable()
export class NotificationsService {

  constructor(
    private readonly notificationsDbService: NotificationsDbService,
    private readonly socketService: SocketService,
    private readonly socketGateway: SocketGateway
  ){}

  async notifyUser( userId: string, payload: CreateNotificationDto){

    const { notification_type, title, content, data, created_by } = payload;

    const notification = await this.notificationsDbService.save(
      new NotificationsDb().bind({
        notification_type,
        title,
        content,
        data,
        user: { id: userId },
        created_by: created_by ? { id: created_by } : null,
        updated_by: created_by ? { id: created_by } : null
      })
    );

    const sessions = await this.socketService.getSessions({ user: { id: userId } });
    const sessionIds = sessions.map(s => s.socket);

    await this.socketGateway.handleMessage(
      {
        title,
        content,
        data
      },
      sessionIds,
      'notification'
    );

    return notification;

  }

  async notifyMultipleUsers( userIds: string[], payload: CreateNotificationDto ){

    const results = [];

    for(const userId of userIds){
      const result = await this.notifyUser(userId, payload);
      results.push(result);
    }

  }

}