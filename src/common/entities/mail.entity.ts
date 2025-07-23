import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
  } from "typeorm";
import { Account } from "./account.entity";
import { Folder } from "./folder.entity";
import { json } from "stream/consumers";
import { FileProcessingInfo } from "./file-processing-info.entity";
import { MailFileProcessingInfo } from "./mail-file-processing-info.entity";

  export enum FileType {
    DOCUMENT = "document",
    FOLDER = "folder",
    LOGIN = "login",
    MAIL = "mail",
    GROUP = "user group",
    ROLE = "role",
    LOGOUT = "logout",
    TASK="task",
    STEP="step",
  }

@Entity("tbl_mail_info")
export class OutlookMail {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  action: string;

  @Column({nullable:true})
  mail_processing_code: string;

  @Column({ nullable: true })
  mail_id: string;

  @Column({ type: "boolean", default: false })
  is_completed: boolean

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

  @Column({ type: "boolean", default: false })
  is_exception: boolean;

  @Column({ nullable: true })
  sender: string;

  @Column("json", { nullable: true })
  recipients: string[];

  @Column("json", { nullable: true })
  cc: string[];

  @Column("json", { nullable: true })
  bcc: string[];

  @OneToMany(()=>MailFileProcessingInfo,(f)=>f.outlook_mail)
  attachments:MailFileProcessingInfo[]

  @Column({
      type: "enum",
      enum: FileType
    })
    file_type: FileType;

    @Column({ nullable: true })
    subject: string;

    @Column({ nullable: true })
    mail_captured_date: Date;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if(obj.is_completed !== undefined) this.is_completed = obj.is_completed;
    if(obj.is_exception !== undefined) this.is_exception = obj.is_exception;
    if(obj.sender !== undefined) this.sender = obj.sender;
    if(obj.recipients !== undefined) this.recipients = obj.recipients;
    if(obj.bcc !== undefined) this.bcc = obj.bcc;
    if(obj.cc !== undefined) this.cc = obj.cc;
    if(obj.attachments !== undefined) this.attachments = obj.attachments;
    if(obj.mail_id !== undefined) this.mail_id = obj.mail_id;
    if(obj.mail_processing_code !== undefined) this.mail_processing_code = obj.mail_processing_code;
    if(obj.file_type !== undefined) this.file_type = obj.file_type;
    if(obj.subject !== undefined) this.subject = obj.subject;
    if(obj.action !== undefined) this.action = obj.action;
    if(obj.mail_captured_date !== undefined) this.mail_captured_date = obj.mail_captured_date;
    return this;
  }
}
