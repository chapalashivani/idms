import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Account } from 'src/common/entities/account.entity';
import { SocketSession } from 'src/common/entities/socket-session.entity';
import { FindManyOptions, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SocketDbService } from 'src/common/db-services/socket.db-service';

@Injectable()
export class SocketService {

  constructor(

    private readonly socketDbService: SocketDbService
  ){}

  create(createSocketDto: any) {
    return 'This action adds a new socket';
  }

  findAll() {
    return `This action returns all socket`;
  }

  findOne(id: number) {
    return `This action returns a #${id} socket`;
  }

  update(id: number, updateSocketDto: any) {
    return `This action updates a #${id} socket`;
  }

  remove(id: number) {
    return `This action removes a #${id} socket`;
  }

  async createSocketSession(socketSession: SocketSession): Promise<SocketSession> {
    // Save the socket session to the database
    return await this.socketDbService.save(socketSession);
  }

  async findSocketSession(socketId: string): Promise<SocketSession | null> {
    return this.socketDbService.findOne({ where: { socket: socketId } });
  }

  async findSocketSessionsByUserId(userId: string): Promise<SocketSession[]> {
    return this.socketDbService.find({ where: { user: { id: userId }  } });
  }

  async deleteSocketSession(socketSession: SocketSession): Promise<void> {
    await this.socketDbService.delete({ id: socketSession.id });
  }

  async removeSocketSession(socketId: string): Promise<void> {
    await this.socketDbService.delete({ socket: socketId });
  }
}
