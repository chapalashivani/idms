import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from "typeorm";
import { Account } from "./account.entity";
import { Status } from "./status.entity";
import { TaskTable } from "./task.entity";
import { Folder } from "./folder.entity";

export enum IssueType {
  DELAYED = "delayed",
  PROCESSING_ERROR = "processing_error",
  MISSING_FILE_NUMBER = "missing_file_number",
  OVER_DUE = "over_due",
  CORRUPTED_FILE = "corrupted_file",
}

export enum ExceptionType {
  TASK = "task",
  DOCUMENT = "document"
}

@Entity("tbl_exception")
export class ExceptionTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: false })
  document_name: string;

  @Column({ nullable: true })
  task_id: string;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  assigned_to: Account;

  @Column({ type: "enum", enum: IssueType, nullable: false })
  issue_type: IssueType;

  @Column({ type: "boolean", default: true })
  is_deadline_missed: boolean;

  @ManyToOne(() => Status, { onDelete: "SET NULL" })
  status: Status;

  @Column({ nullable: true })
  time_delayed: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  created_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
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

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "boolean", default: false })
  is_deleted: boolean;

  @ManyToOne(() => TaskTable, { nullable: true })
  @JoinColumn()
  task: TaskTable;

  @Column({ type: "timestamp", nullable: true })
  resolved_at?: Date;

  @ManyToOne(() => Folder, { nullable: true })
  @JoinColumn()
  folder: Folder;

  @Column({nullable: true})
  doc_id: string;

  @Column({nullable:true})
  doc_temp_id: string;

  @Column({ type: "enum", enum: ExceptionType, nullable: false })
  type: ExceptionType;
  

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.document_name !== undefined) this.document_name = obj.document_name;
    if (obj.assigned_to !== undefined) this.assigned_to = obj.assigned_to;
    if (obj.issue_type !== undefined) this.issue_type = obj.issue_type;
    if (obj.is_deadline_missed !== undefined)
      this.is_deadline_missed = obj.is_deadline_missed;
    if (obj.status !== undefined) this.status = obj.status;
    if (obj.time_delayed !== undefined) this.time_delayed = obj.time_delayed;
    if (obj.description !== undefined) this.description = obj.description;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.task_id !== undefined) this.task_id = obj.task_id;
    if (obj.task !== undefined) this.task = obj.task;
    if (obj.resolved_at !== undefined) this.resolved_at = obj.resolved_at;
    if (obj.folder !== undefined) this.folder = obj.folder;
    if (obj.doc_id !== undefined) this.doc_id = obj.doc_id;
    if (obj.doc_temp_id !== undefined) this.doc_temp_id = obj.doc_temp_id;
    if (obj.type !== undefined) this.type = obj.type;

    return this;
  }
}
