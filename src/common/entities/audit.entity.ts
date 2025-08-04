import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Account } from "./account.entity";
import { Folder } from "./folder.entity";
import { OutlookMail } from "./mail.entity";

export enum AuditType {
  DOCUMENT = "document",
  FOLDER = "folder",
  LOGIN = "login",
  MAIL = "mail",
  GROUP = "user group",
  ROLE = "role",
  LOGOUT = "logout",
  TASK="task",
  STEP="step",
  FILE_MARKER="file marker",
  ENTITY_SETTING="entity setting",
  FOLDER_STRUCTURE="folder structure",
  PAGE_MARKER="page marker",
  MARKED_PAGE="marked page",
  DEPARTMENT = "department",
}

@Entity("tbl_audit")
export class Audit {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({type:'text'})
  action: string;


  @Column({nullable:true})
  page_count: number;


  @Column({
    type: "enum",
    enum: AuditType,
  })
  audit_type: AuditType;

  @Column({ nullable: true })
  temp_id: string;

  @ManyToOne(() => Folder, { onDelete: "SET NULL" })
  folder: Folder;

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

  @Column({ nullable: true })
  add_data: string;

  @Column({ nullable: true })
  removed_data: string;

  @Column({ nullable: true })
  file_number: string;

  @Column({ nullable: true })
  folder_name: string;

  @Column({ nullable: true })
  color_code: string;

  @ManyToOne(() => OutlookMail, { onDelete: "SET NULL" })
  outlook_mail: OutlookMail;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.action !== undefined) this.action = obj.action;
    if (obj.page_count !== undefined) this.page_count = obj.page_count;
    if (obj.audit_type !== undefined) this.audit_type = obj.audit_type;
    if (obj.folder !== undefined) this.folder = obj.folder;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.add_data !== undefined) this.add_data = obj.add_data;
    if (obj.removed_data !== undefined) this.removed_data = obj.removed_data;
    if(obj.temp_id !== undefined) this.temp_id = obj.temp_id;
    if(obj.file_number !== undefined) this.file_number = obj.file_number;
    if(obj.folder_name !== undefined) this.folder_name = obj.folder_name;
    if(obj.color_code !== undefined) this.color_code = obj.color_code;
    if(obj.outlook_mail !== undefined) this.outlook_mail = obj.outlook_mail;
    return this;
  }
}
