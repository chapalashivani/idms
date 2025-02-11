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
// import { SocketAuthGuard } from 'src/guard/socket.guard';

@WebSocketGateway({
  cors: '*:*',
  namespace: '/api/socket',
  transports: ['websocket', 'polling'],
  path: '/api/socket',
})
export class SocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  constructor(private readonly socketService: SocketService) {}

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
