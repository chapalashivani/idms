import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Account } from "./account.entity";
 
@Entity("tbl_socket_session")
export class SocketSession {
  @PrimaryGeneratedColumn("uuid")
  id: string;
 
  @Column({ nullable: false })
  socket: string;
 
  @ManyToOne(() => Account, (user) => user.socket_session)
  user: Account;
 
  @CreateDateColumn()
  created_at: Date;
 
  @UpdateDateColumn()
  updated_at: Date;

  @Column({type: 'varchar', default: ''})
  browser_id: string;
 
  public bind(data: any) {
    if (data) {
      if (data?.id) this.id = data.id;
      if (data?.socket) this.socket = data.socket;
      if (data?.user) this.user = data.user;
      if (data?.browser_id) this.browser_id = data.browser_id;
      return data;
    }
  }
}
 