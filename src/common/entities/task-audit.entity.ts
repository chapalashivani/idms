import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Account } from "./account.entity";
import { TaskTable } from "./task.entity";

@Entity("tbl_task_audit")
export class TaskAudit {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({type:'text'})
  action: string;

  @Column({ nullable: true })
  old_value: string;

  @Column({ nullable: true })
  new_value: string;

  @ManyToOne(() => TaskTable, { onDelete: "SET NULL" })
  task: TaskTable;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at: Date;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "boolean", default: false })
  is_deleted: boolean;


  @Column({ nullable:true })
  color_code: string;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.action !== undefined) this.action = obj.action;
    if (obj.task !== undefined) this.task = obj.task;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.old_value !== undefined) this.old_value = obj.old_value;
    if (obj.new_value !== undefined) this.new_value = obj.new_value;
    if(obj.color_code!==undefined) this.color_code=obj.color_code
    return this;
  }
}