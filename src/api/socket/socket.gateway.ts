import { Injectable, UseGuards } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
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
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SocketSession } from 'src/common/entities/socket-session.entity';
import { NotificationsDbService } from 'src/common/db-services/notifications.db-service';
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
    private readonly socketService: SocketService,
    private readonly accountDbService: AccountDbService,
    private readonly notificationsDbService: NotificationsDbService
  ) {}

  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    console.log('Socket initiated');
  }

  async handleConnection(client: Socket) {
    // console.log(`Client connected: ${client.handshake.auth.authorization} ===== ${client.id}`);
    try {
      const browser_id = client.handshake.auth.browser_id;
      // console.log('browser_d:', browser_id);
      // if (client.handshake.auth.type != "Node") {
        const validUser = await this.socketService.verifyUser(
          client.handshake.auth.authorization
        );
        if (validUser) {
          await this.socketService.addSession(
            validUser,
            client.id,
            browser_id
          );
        }
      // }
    } catch (e) {
      console.log(e);
    }
  }

  async handleDisconnect(client: Socket) {
    // console.log(`Client disconnected: ${client.id}`);
    let authendicated = await this.socketService.verifyUser(
      client?.handshake?.auth?.authorization
    );
    if (authendicated) {
      this.socketService.deleteSession({
        socket: client.id,
      });
    }
    client.disconnect();
  }

  async handleMessage(payload: any,sessions:string[],message:string) {
    // console.log("user:", payload);
    // console.log("sessions:", sessions);
    const socketSession = await this.socketService.getSessions({ socket: In(sessions) });
    // console.log("socketSession:", socketSession);
    if (socketSession && socketSession.length) {
      socketSession.map(async (session) => {
        let cons = await this.server.to(session.socket).emit(message, payload);
      });
    }
    // this.server.emit('chatMessage', payload); // Broadcast the message to all connected clients
  }

  // async handleNotification(payload: any[]) {
  //   // console.log("user:", payload);
  //   // console.log("sessions:", sessions);
  //   payload.map(async (data) => {
  //     const socketSession = await this.socketService.getSessions({
  //       user: { id:data?.user },
  //     });
  //     if (socketSession && socketSession.length) {
  //       socketSession.map(async (session) => {
  //         const unreadCount = await this.notificationsDbService.count({
  //           where: {
  //             user: { id: data?.user },
  //             is_read: false,
  //             is_deleted: false,
  //           },
  //         });
  //         // console.log(unreadCount,"unreadCount")
  //         await this.server.to(session.socket).emit("notification-count", { unreadCount });
  //         await this.server.to(session.socket).emit(data?.type, payload);
  //       });
  //     }
  //   })
    
  //   // this.server.emit('chatMessage', payload); // Broadcast the message to all connected clients
  // }

  async handleNotification(payload: any[]) {
    for (const data of payload) {
      try {
        const socketSession = await this.socketService.getSessions({
          user: { id: data?.user },
        });
  
        if (socketSession?.length) {
          for (const session of socketSession) {
            const unreadCount = await this.notificationsDbService.count({
              where: {
                user: { id: data?.user },
                is_read: false,
                is_deleted: false,
              },
            });
  
            await this.server.to(session.socket).emit("notification-count", { unreadCount });
            await this.server.to(session.socket).emit(data?.type, payload);
          }
        }
      } catch (err) {
        if (err instanceof CustomError) {
          console.error("Handled CustomError:", err.message);
        } else {
          console.error("Unexpected error:", err);
        }
      }
    }
  }
  

}
