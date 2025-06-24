import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Account } from "./account.entity";
import { TaskTable } from "./task.entity";

export enum notificationType {
 
  TASK = 'task',
  DOCUMENT = 'document'
 
}
@Entity("tbl_notification")
export class Notifications {

    @PrimaryGeneratedColumn("uuid")
    public id!: string;

    @Column({ type: "varchar", nullable: true})
    code: string;
 
    @Column({
        type: "enum",
        enum: notificationType
    })
    type: notificationType;

    // @Column({ type: 'varchar'})
    // notification_type: string;
 
    @Column({ type: "varchar"})
    public title: string;
 
    @Column({ type: "varchar"})
    public content:string;
 
    @Column('json')
    public data: object;
 
    @ManyToOne(() => Account)
    @JoinColumn()
    user: Account;
 
    @Column({ type: 'boolean', default: false })
    is_read: boolean;
 
    @Column({ type: 'boolean', default: false })
    is_deleted: boolean;
 
    @CreateDateColumn()
    created_at: Date;
 
    @UpdateDateColumn()
    updated_at: Date;
 
    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    created_by: Account;
 
    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    updated_by: Account;
 
    public bind(obj: any) {
      if (obj) {
        if (obj.id) this.id = obj.id;
        if (obj.code) this.code = obj.code;
        if (obj.type) this.type = obj.type;
        if (obj.title) this.title = obj.title;
        if (obj.content) this.content = obj.content;
        if (obj.data) this.data = obj.data;
        if (obj.user) this.user = obj.user;
        if (obj.is_read) this.is_read = obj.is_read;
        if (obj.is_deleted) this.is_deleted = obj.is_deleted;
        if (obj.created_by) this.created_by = obj.created_by;
        if (obj.updated_by) this.updated_by = obj.updated_by;
      }
      return this;
    }
}