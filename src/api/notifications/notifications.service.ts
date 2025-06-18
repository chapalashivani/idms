import { Injectable } from "@nestjs/common";
import { NotificationsDbService } from "src/common/db-services/notifications.db-service";
import { SocketService } from "../socket/socket.service";
import { SocketGateway } from "../socket/socket.gateway";
import { CreateNotificationDto } from "./dto/notifications.dto";
import { NotificationsDb } from "src/common/entities/notifications.entity";
import { Between } from "typeorm";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FieldSetMapper } from "src/utility/search/fieldset.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";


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

  async searchNotifications(
    userId: string,
    filters: any = {},
    pagination = {} as SearchInputDto,
    order = {} as SearchInputDto,
    fieldset?: any,
    relations?: string[]
  ): Promise<any> {
    const where: any = {
      user: { id: userId },
      is_deleted: false,
      ...filters
    };
  
    if (filters?.start_date && filters?.end_date) {
      where.created_at = Between(new Date(filters.start_date), new Date(filters.end_date));
      delete filters.start_date;
      delete filters.end_date;
    }
  
    const { skip, take } = PaginationMapper(pagination);
    const orderBy = OrderMapper(order);
  
    const searchFilter: any = {
      where,
      skip,
      take,
      order: orderBy,
      relations,
    };
  
    if (fieldset) {
      searchFilter.select = FieldSetMapper(fieldset);
    }
  
    const [data, total] = await this.notificationsDbService.findAndCount(searchFilter);
    const unreadCount = await this.notificationsDbService.count({
      where: {
        user: { id: userId },
        is_read: false,
        is_deleted: false,
      }
    });
  
    return {
      data,
      total,
      pagination: { skip, take },
      unread_count: unreadCount
    };
  }

}