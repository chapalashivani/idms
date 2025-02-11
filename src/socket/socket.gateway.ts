import { Injectable, UseGuards } from '@nestjs/common';
import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { SocketService } from './socket.service';
import path from 'path';
// import { JwtAuthGuard } from 'src/guard/jwt.guard';
// import { CcConnectGuard } from 'src/guard/cc-connect.guard';
import { Request } from 'express';
import { AccountDbService } from 'src/common/db-services/account.db-service';
import { CustomError } from 'src/api/i18n/i18nIdms.service';
import { Account } from 'src/common/entities/account.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
// import { SocketAuthGuard } from 'src/guard/socket.guard';

@WebSocketGateway({
  cors: '*:*',
  namespace: '/api/v1/socket',
  transports: ['websocket', 'polling'],
  path: '/api/v1/socket',
})
export class SocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  constructor(
    // private readonly socketService: SocketService,
    private readonly accountDbService: AccountDbService
  ) {}

  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    console.log('Socket initiated');
  }

  async handleConnection(client: Socket, ...args: any[]) {
    console.log('Client connected', client.id);
  }

  async handleDisconnect(client: Socket) {
    console.log('Client disconnected', client.id);
    // Deleting the session details after logged
    // await this.socketService.deleteSession(client.id);
  }

  // @SubscribeMessage('verifyOtp')
  // async handleVerifyOtp(client: Socket, data: any):Promise<void>{

  //   try {

  //     const { email, otp } = data;

  //     const account = await this.accountDbService.findOne({
  //       where: { email }
  //     });

  //     if (!account) {
  //       throw new CustomError({ code: 11007, message: 'Account not found' });
  //     }

  //     if (account.otp !== otp) {
  //       throw new CustomError({ code: 11005, message: 'Invalid OTP' });
  //     }

  //     if (account.otp_expired_at < new Date()) {
  //       throw new CustomError({ code: 11006, message: 'OTP expired' });
  //     }

  //     client.emit('otpVerificationSuccess', {
  //       message: 'OTP verified successfully',
  //     });

  //   }catch (error) {

  //     client.emit('otpVerificationError', {
  //       code: error?.code || 500,
  //       message: error?.message || 'Internal Server Error',
  //     });

  //   }
  // }

  // @UseGuards(SocketAuthGuard)
  // @SubscribeMessage('joined')
  // async sessionConnect(client: Socket, request: Request) {
  //   const user_id = client.handshake.auth.user.id;
  //   // After validating the token fetching the user id to get the user data
  //   const user = await this.socketService.getUserDetails(user_id);
  //   // let session: any;
  //   if (user_id === 'excelsiorAdmin') {
  //     const AdminSession = await this.socketService.createAdminSession(
  //       client,
  //       user,
  //     );
  //     console.log("AdminSession", AdminSession)
  //     return {
  //       message: 'Admin session connected successfully!',
  //     };
  //   }

  //   const userSession = await this.socketService.createUserSession(
  //     client,
  //     user,
  //   );
  //   console.log('userSession', userSession);
  //   return {
  //     message: 'User session connected successfully!',
  //   };
  // }

  // @UseGuards(SocketAuthGuard)
  // @SubscribeMessage('notification-count')
  // async handleMessage(client: Socket, payload: any) {
  //   const count = await this.socketService.getNotificationCount(
  //     client.handshake.auth?.user?.id,
  //   );
  //   return { count: count };
  // }

  // async emitNotification(user_id: string) {
  //   console.log("user_id", user_id)
  //   if (user_id === 'excelsiorAdmin') {
  //     console.log("emitNotification entering admin", user_id)
  //     const sessions = await this.socketService.getAdminSession({
  //       where: { admin: { admin_Id: user_id } },
  //     });
  //     if (sessions.length) {
  //       sessions.forEach((value) => {
  //         this.server.to(value).emit('receive-notification');
  //       });
  //     }

  //   }else{
  //     console.log("emitNotification entering user", user_id)
  //     const sessions = await this.socketService.getSession({
  //       where: { user: { user_Id: user_id } },
  //     });
  //     if (sessions.length) {
  //       sessions.forEach((value) => {
  //         this.server.to(value).emit('receive-notification');
  //       });
  //     }
  //   }
  // }

  // @UseGuards(SocketAuthGuard)
  // @SubscribeMessage('read-notification')
  // async readNotifications(client: Socket, payload: any) {
  //   console.log("payload", payload)
  //   const count = await this.socketService.readNotifications(
  //     client.handshake.auth?.user?.id,
  //     // payload.id
  //   );
  //   this.server.to(client.id).emit('receive-notification');
  //   return count;
  // }

  // async sendCreateMessage(user_id: string, message?: any) {
  //   console.log("user_id", user_id)
  //   if (user_id === 'excelsiorAdmin') {
  //     console.log("sendCreateMessage entering admin", user_id)
  //     const sessions = await this.socketService.getAdminSession({
  //       where: { admin: { admin_Id: user_id } },
  //     });
  //     if (sessions.length) {
  //       sessions.forEach((value) => {
  //         this.server.to(value).emit('receive-notification');
  //         this.server.to(value).emit('notification-message', message);
  //         // this.server.to(value)
  //       });
  //     }
  //   }else{
  //     console.log("sendCreateMessage entering user", user_id)
  //     const sessions = await this.socketService.getSession({
  //       where: { user: { user_Id: user_id } },
  //     });
  //     if (sessions.length) {
  //       sessions.forEach((value) => {
  //         this.server.to(value).emit('receive-notification');
  //         this.server.to(value).emit('notification-message', message);
  //         // this.server.to(value)
  //       });
  //     }
  //   }
  // }
}
