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
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SocketSession } from 'src/common/entities/socket-session.entity';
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
    private readonly accountDbService: AccountDbService
  ) {}

  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    console.log('Socket initiated');
  }

  emit(event: string, data: any) {
    if (this.server) {
      this.server.emit(event, data);
    } else {
      console.error('Socket server is not initialized');
    }
  }

  async handleConnection(client: Socket, ...args: any[]) {
    console.log('Client connected handleConnection', client.id);
  }

  async handleDisconnect(client: Socket) {
    console.log('Client disconnected', client.id);
    // Deleting the session details after logged
    await this.socketService.removeSocketSession(client.id);
  }

  private async getUserFromConnection( client: Socket ){
    const userId: string | string[] = client.handshake.query.userId;
    if(userId && typeof(userId) === 'string' ){
      return await this.accountDbService.findOne({
        where: { id: userId },
        relations: ["socket_session"]
      });
    }
    return null;
  }

  @SubscribeMessage('join')
  async sessionConnect(client: Socket, userId: string){
    try {
    
      // Check if user exists in the database
      const user = await this.accountDbService.findOne({
        where: { id: userId },
        relations: ['socket_session'],
      });
  
      if (!user) {
        throw new Error('User not found');
      }
  
      // Create a new socket session for the user
      const socketSession = new SocketSession();
      socketSession.socket = client.id;  // Use the socket ID of the current connection
      socketSession.user = user;         // Associate the socket with the user
  
      // Save the socket session to the database
      await this.socketService.createSocketSession(socketSession);
  
      // You can emit a confirmation or event to the client if needed
      client.emit('joined', { success: true, message: 'Successfully joined the socket', accountId: userId });
      
      console.log(`User ${userId} connected with socket ID: ${client.id}`);
      
    } catch (error) {
      // Handle any errors and send an error event to the client if needed
      console.error('Error in sessionConnect:', error.message);
      client.emit('joined', { success: false, message: error.message });
    }
  }

  @SubscribeMessage('leave')
  async sessionLeave(
    client: Socket,
    userId: string
  ){
    try{
      console.log('userid: ', userId)
      console.log('client:', client.id)
      const user = await this.accountDbService.findOne({
        where: { id: userId },
        relations: ['socket_session'],
      });

      // console.log('user: ', user)

      if (!user) {
        throw new Error('User not found');
      }
      
      const socketSessions = user.socket_session;
      if (!socketSessions || socketSessions.length === 0) {
          throw new Error('No active socket sessions found for the user');
      }

      const sessionToRemove = socketSessions.find((session) => session.socket === client.id);
      if (!sessionToRemove) {
        throw new Error('Socket session not found for this client');
      }
      await this.socketService.deleteSocketSession(sessionToRemove);
      client.emit('left', { success: true, message: 'Successfully left the socket session' });
      console.log(`Socket session removed for client ID: ${client.id} (User ID: ${userId})`);

    } catch (error){
      console.error('Error in sessionLeave:', error.message);
      client.emit('left', { success: false, message: error.message });
    }
  }

  @SubscribeMessage('accountDeactivation') // listens for deactivation events
  async handleAccountDeactivation(
    @MessageBody() data: { accountId: string; message: string }
  ){
    const { accountId, message } = data;
    
    try{

      const user = await this.accountDbService.findOne({
        where: { id: accountId },
        relations: ['socket_session'],
      });

      if (!user) {
        throw new Error('User not found');
      }

      const sockets = await this.socketService.findSocketSessionsByUserId(accountId);
      if(!sockets || sockets.length === 0){
        throw new WsException('No active socket sessions found for this account');
      }

      console.log('sockets:', sockets);

      sockets.forEach(socketSession => {
        const socketId = socketSession.socket;
        this.server.to(socketId).emit('accountDeactivated', { accountId, message });
        console.log(`Emitted account deactivation to socket: ${socketId}`);
      });
    
      console.log(`Account deactivated: ${accountId}`);
    } catch (error) {
      console.error('Error in handleAccountDeactivation:', error.message);
      throw new WsException(error.message);
    }
  }

}
