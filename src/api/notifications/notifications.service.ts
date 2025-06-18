import { Injectable } from "@nestjs/common";
import { NotificationsDbService } from "src/common/db-services/notifications.db-service";
import { SocketService } from "../socket/socket.service";
import { SocketGateway } from "../socket/socket.gateway";
import { CreateNotificationDto } from "./dto/notifications.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { Notifications } from "src/common/entities/notifications.entity";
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
  ){}

  // async create(req, res): Promise<any> {
  //   try {
  //     const user = req?.user;
  //     const { body } = req;
  //     let notifyData = {
  //       title: body?.title,
  //       type: body?.type,
  //       content: body?.content,
  //       data: body?.data,
  //       user: user?.id,
  //       created_by:user?.id
  //     };
  //     let userNotificationData = new Notifications().bind({...notifyData});
  //     const data = await this.notificationsDbService.save(userNotificationData);
  //     return res
  //       .status(200)
  //       .send(this.i18n.handleSuccess("notification_create", res?.locals?.lang, {id:data?.id}));
  //   } catch (e) {
  //     return res
  //       .status(400)
  //       .send(this.i18n.handleError(e?.message, res?.locals?.lang));
  //   }
  // }

  async create(notifications: Notifications[], userIds: string[]) {
    const saved = await this.notificationsDbService.saveMultiple(notifications);
  
    const sessions = await this.socketService.getSessions({
      user: { id: In(userIds) },
    });
  
    const sessionIds = sessions.map(session => session.socket);
  
    if (sessionIds.length) {
      const sample = notifications[0]; // assume same title/content/data
      await this.socketGateway.handleMessage(
        {
          title: sample.title,
          content: sample.content,
          data: sample.data,
        },
        sessionIds,
        'notification'
      );
    }
  
    return saved;
  }
  
  async list(req, res): Promise<any> {
    try {
      let user = req?.user;
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "title";
      filter_input.is_deleted = false
      filter_input.user = {
        id: user?.id,
      };
      filter_input.is_read = query.is_read 
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by","user"],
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

  async markAsRead(req, res, notificationId: string): Promise<any>{
    try{

      const { query } = req;

      const user = req?.user;

      const notification = await this.notificationsDbService.findOne({
        where: { id: notificationId, is_deleted: false }
      });

      if(!notification){
        throw new CustomError({ code: 11002, source: "Notification" });
      }

      const updated_notification = await this.notificationsDbService.save({
        ...notification,
        is_read: true,
        updated_by: user
      });

      console.log('updated: ', updated_notification)

      return res.status(200).send(this.i18n.handleSuccess(
        { actions: 'updated', source: 'Notification' },
        'en'
      ))


    }catch(error){
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async markAllAsRead(req, res):Promise<any>{
    try{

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
          { actions: 'updated', source: 'Notifications' },
          'en'
        )
      );

    }catch(error){
      return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
    }
  }
  
}
