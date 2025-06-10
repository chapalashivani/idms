import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Account } from "./account.entity";
import { Division } from "./division.entity";


@Entity("tbl_task_master")
export class TaskMasterTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", nullable: false, length: 100 })
  task_name: string;  

  @Column({ type: "text", nullable: false })
  task_description: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "boolean", default: false })
  is_deleted: boolean;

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

  @ManyToOne(() => Division, { nullable: true })
  @JoinColumn()
  division: Division;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.task_name !== undefined) this.task_name = obj.task_name;
    if (obj.task_description !== undefined)
      this.task_description = obj.task_description;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.division !== undefined) this.division = obj.division;
    return this;
  }
}
