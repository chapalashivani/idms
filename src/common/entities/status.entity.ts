import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Account } from "./account.entity";

export enum StatusType {
    UNASSIGNED = "unassigned",
    TODO = "todo",
    IN_PROGRESS = "in_progress",
    IN_REVIEW = "in_review",
    COMPLETED = "completed",
  }
 
@Entity("tbl_status")
export class Status {
   @PrimaryGeneratedColumn("uuid")
   id: string;
 
   @Column({ type: "enum", enum: StatusType, nullable: false })
   status?: StatusType;

   @CreateDateColumn()
    created_at: Date;
  
    @UpdateDateColumn()
    updated_at: Date;
  
    @DeleteDateColumn()
    deleted_at: Date;
  
    @ManyToOne(() => Account)
    created_by: Account;
  
    @ManyToOne(() => Account)
    updated_by: Account;
  
    @Column({ type: 'boolean', default: false  })
    is_deleted: boolean;

    @Column({ type: 'boolean', default: false  })
    is_active: boolean;
 
 
  public bind(data: any) {
    if (data) {
      if (data?.id) this.id = data.id;
      if (data?.status) this.status = data.status;
      if (data?.is_deleted) this.is_deleted = data.is_deleted;
      if (data?.is_active) this.is_active = data.is_active;
      if (data?.created_at) this.created_at = data.created_at;
      if (data?.deleted_at) this.deleted_at = data.deleted_at;
      if (data?.updated_at) this.updated_at = data.updated_at;    
      if (data?.created_by) this.created_by = data.created_by;
      if (data?.updated_by) this.updated_by = data.updated_by;
      return data;
    }
  }
}
 