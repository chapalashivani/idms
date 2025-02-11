import { Injectable } from '@nestjs/common';
import { SocketGateway } from './socket.gateway';

@Injectable()
export class SocketService {

  constructor(private readonly socketGateway: SocketGateway){}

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

  emit(event: string, data: any) {
    if (this.socketGateway.server) {
      this.socketGateway.server.emit(event, data);
    } else {
      console.error('Socket server is not initialized');
    }
  }
}
