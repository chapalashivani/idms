import { Column, CreateDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Account } from "./account.entity";
import { Department } from "./department.entity";
import { TaskTable } from "./task.entity";

@Entity("tbl_task_notes")
export class TaskNotes {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @ManyToOne(() => TaskTable, { onDelete: "SET NULL" })
  task: TaskTable;

  @Column({ type: "boolean", default: false })
  is_deleted: boolean;

  @Column({ type: "boolean", default: true })
  is_active: boolean;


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
  deleted_at?: Date;

  @Column({ type: "varchar", nullable: true })
  notes: string;

  @ManyToMany(() => Account)
  @JoinTable({
    name: 'tbl_task_notes_mention_user',
  })
  mentioned_users: Account[];

  public bind(obj) {
    if (obj.id != undefined) this.id = obj.id;
    if (obj.task != undefined) this.task = obj.task;
    if (obj.is_deleted != undefined) this.is_deleted = obj.is_deleted;
    if (obj.is_active != undefined) this.is_active = obj.is_active;
    if (obj.created_by != undefined) this.created_by = obj.created_by;
    if (obj.updated_by != undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by != undefined) this.deleted_by = obj.deleted_by;
    if (obj.created_at != undefined) this.created_at = obj.created_at;
    if (obj.updated_at != undefined) this.updated_at = obj.updated_at;
    if (obj.deleted_at != undefined) this.deleted_at = obj.deleted_at;
    if (obj.notes != undefined) this.notes = obj.notes;
    if (obj.mentioned_users != undefined) this.mentioned_users = obj.mentioned_users;
    return this;
  }



}
