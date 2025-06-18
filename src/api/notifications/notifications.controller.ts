import {
    Controller,
    UseGuards,
    Get,
    Res,
    Req,
    Post,
    Query,
    Body,
    Delete,
    Param,
    Patch,
  } from "@nestjs/common";
  import { Request, Response } from "express";
import { I18nAbstractLoader } from "nestjs-i18n";
import { Notifications, notificationType } from "src/common/entities/notifications.entity";
  import { AuthGuard } from "src/guard/auth.guard";
import { CreateNotificationDto } from "./dto/notifications.dto";
import { NotificationsService } from "./notifications.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";


  @Controller("notification")
  @UseGuards(AuthGuard)
  export class NotificationController {
    constructor(
        private readonly notificationsService: NotificationsService,
    ) {}
  
    // @Post("")
    // public async createNotification(
    //   @Req() req: Request,
    //   @Body() body: CreateNotificationDto,
    //   @Res() res: Response
    // ) {
    //   return this.notificationsService.create(req,res)
    // }

    @Post("/list")
    @UseGuards(AuthGuard)
    async notificationList(
      @Req() req: Request,
      @Res() res: Response,
      @Query() param: SearchInputDto,
      @Body() body: any
    ) {
      return this.notificationsService.list(req, res);
    }

    @Patch('/mark-read/:id')
    @UseGuards(AuthGuard)
    async markAsRead(
      @Req() req: Request,
      @Res() res: Response,
      @Param("id") notificationId: string
    ){
      return this.notificationsService.markAsRead(req, res, notificationId);
    }

    @Post('/mark-all-read')
    @UseGuards(AuthGuard)
    async markAllAsRead(
      @Req() req: Request,
      @Res() res: Response
    ){
      return this.notificationsService.markAllAsRead(req, res);
    }

  
    // @Get("/unread-messages")
    // async getAllNotifications(
    //   @Res() res: Response,
    //   @Req() req: Request
    // ): Promise<any> {
    //   try {
    //     let created_by = res?.locals?.user?.id;
    //     let getUnreadmessages =
    //       await this.usernotificationService.getAllNotifications({
    //         user: {
    //           id: created_by,
    //         },
    //         is_read: false,
    //         is_deleted: false,
    //         type: notificationType.INCIDENT_NOTIFICATION,
    //       });
    //       return res
    //       .status(200)
    //       .send(
    //         this.i18n.handleSuccess(
    //           "notification_data",
    //           res?.locals?.lang,
    //           null,
    //           getUnreadmessages
    //         )
    //       );
    //   } catch (e) {
    //     return res
    //       .status(400)
    //       .send(this.i18n.handleError(e?.message, res?.locals?.lang));
    //   }
    // }
  
    // @Delete("/:id")
    // async deleteNotification(
    //   @Param("id") id: string,
    //   @Res() res: Response,
    //   @Req() req: Request
    // ): Promise<any> {
    //   try {
    //     let created_by = res?.locals?.user?.id;
    //     const existingNotification =
    //       await this.usernotificationService.getNotifications({
    //         id: id,
    //         is_deleted: false,
    //       });
    //     if (!existingNotification) {
    //       throw new CustomError({code:11002,source:"Notification"});
    //     }
  
    //     await this.usernotificationService.updateNotifications(
    //       { id: id },
    //       {
    //         is_deleted: 1,
    //         updated_by: created_by,
    //       }
    //     );
    //     return res
    //     .status(200)
    //     .send(
    //       this.i18n.handleSuccess(
    //         "notification_delete",
    //         res?.locals?.lang,
    //         null,
    //         { id: id }
    //       )
    //     );
    // } catch (e) {
    //   return res
    //     .status(400)
    //     .send(this.i18n.handleError(e?.message, res?.locals?.lang));
    // }
    
    // }
  
    // @Post("/delete-all")
    // async deleteAllNotification(
    //   @Param("id") id: string,
    //   @Res() res: Response,
    //   @Req() req: Request
    // ): Promise<any> {
    //   try {
    //     let created_by = res?.locals?.user?.id;
  
    //     await this.usernotificationService.updateNotifications(
    //       {
    //         user: { id: created_by },
    //         type: notificationType.INCIDENT_NOTIFICATION,
    //       },
    //       {
    //         is_deleted: 1,
    //         updated_by: created_by,
    //       }
    //     );
    //     return res
    //     .status(200)
    //     .send(
    //       this.i18n.handleSuccess(
    //         "notification_delete_all",
    //         res?.locals?.lang,
    //         null
    //       )
    //     );
    // } catch (e) {
    //   return res
    //     .status(400)
    //     .send(this.i18n.handleError(e?.message, res?.locals?.lang));
    // }
    // }
  }
  