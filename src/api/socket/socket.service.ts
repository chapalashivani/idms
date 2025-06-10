import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Account } from 'src/common/entities/account.entity';
import { SocketSession } from 'src/common/entities/socket-session.entity';
import { FindManyOptions, In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SocketDbService } from 'src/common/db-services/socket.db-service';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class SocketService {

  constructor(
    private readonly authService: AuthService,
    private readonly socketDbService: SocketDbService
  ){}

  async verifyUser(token: string) {
    try {
      if (!token) {
        return false;
      } else if (!token.includes("Bearer ")) {
        return false;
      } else {
        const split_token = token.replace("Bearer ", "");
        let verifyToken = await this.authService.verifyToken(split_token)
        // console.log("verifyToken",verifyToken)
        if(verifyToken){
          return verifyToken
        }
        return false;
      }
    } catch (err) {
        // console.log("err", err);
        return false;
    }
  } 

  async addSession(user: Account, id: string, browser_id: string) {

    const session = await this.socketDbService.save(new SocketSession().bind({
        socket: id,
        user: user,
        browser_id: browser_id
    }));
    return session;

  }

  async deleteSession(query: any) {
    return await this.socketDbService.delete(query);
  }

  async getSessions(payload:any): Promise<SocketSession[]> {
    return await this.socketDbService.find(payload);
  }

}
