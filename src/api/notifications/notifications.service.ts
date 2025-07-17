import { Injectable } from "@nestjs/common";
import { NotificationsDbService } from "src/common/db-services/notifications.db-service";
import { SocketService } from "../socket/socket.service";
import { SocketGateway } from "../socket/socket.gateway";
import { CreateNotificationDto } from "./dto/notifications.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { Notifications, notificationType } from "src/common/entities/notifications.entity";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { OrderMapper } from "src/utility/search/order.mapper";
import { In } from "typeorm";



@Injectable()
export class NotificationsService {

  constructor(
    private readonly notificationsDbService: NotificationsDbService,
    private readonly i18n: I18nIdmsService,
    private readonly socketService: SocketService,
    private readonly socketGateway: SocketGateway
  ) { }

  async create(req, res): Promise<any> {
    try {
      const user = req?.user;
      const { body } = req;
      let notifyData = {
        title: body?.title,
        type: body?.type,
        content: body?.content,
        data: body?.data,
        user: user?.id,
        created_by: user?.id
      };
      let userNotificationData = new Notifications().bind({ ...notifyData });
      const data = await this.notificationsDbService.save(userNotificationData);

      
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "create", source: 'Notification' }, "en", {
            id: data?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createNotificationTrigger(notifications: Notifications[]) {
    console.log("hiiii");
    
    const saved = await this.notificationsDbService.saveMultiple(notifications);
   
    await this.socketGateway.handleNotification(notifications);
    console.log("saved",saved);
    
    return saved;

  }

  async list(req, res): Promise<any> {
    try {
      let user = req?.user;
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "title,content,code";
      filter_input.is_deleted = false
      filter_input.user = {
        id: user?.id,
      };

      if (filter_input.is_read) {
        filter_input.is_read = filter_input.is_read
      }

      if (filter_input.type) {
        filter_input.type = filter_input.type
      }
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "user"],
      };
      const [data, total] = await this.notificationsDbService.findAndCount(searchFilter);

      const send_data = { data: data, total, pagination };

      // //To Read All messages
      // await this.notificationsDbService.update(
      //   {
      //     user: {
      //       id: user?.id
      //     },
      //   },
      //   {
      //     is_read: 1,
      //     updated_by: user?.id
      //   }
      // );
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Notification" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async markAsRead(req, res): Promise<any> {
    try {

      const user = req?.user;
      const { params, body } = req;
      const notification = await this.notificationsDbService.findOne({
        where: { id: params?.id, is_deleted: false }
      });
      if (!notification) {
        throw new CustomError({ code: 11002, source: "Notification" });
      }

      const updated_notification = await this.notificationsDbService.save({
        ...notification,
        is_read: !notification?.is_read,
        updated_by: user
      });

    
      return res.status(200).send(this.i18n.handleSuccess(
        { actions: 'update', source: 'Notification' },
        'en',
        { id: updated_notification?.id }
      ))


    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async markAllAsRead(req, res): Promise<any> {
    try {

      const user = req?.user;

      await this.notificationsDbService.update(
        {
          user: user?.id,
          is_read: false
        },
        {
          is_read: true,
          updated_by: user?.id
        }
      );

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'update', source: 'Notifications' },
          'en'
        )
      );

    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
    }
  }

}
