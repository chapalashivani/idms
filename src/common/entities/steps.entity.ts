import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { Account } from "./account.entity";
import { Department } from "./department.entity";
import { Division } from "./division.entity";

@Entity("tbl_steps")
export class StepsTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: false })
  step_name: string;

  // @Column({ nullable: false })
  // serial_number: number;

  @ManyToOne(() => Department, { onDelete: "SET NULL" })
  department: Department;

  @ManyToOne(() => Division, { onDelete: "SET NULL" })
  division: Division;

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


  @ManyToMany(() => Account,account => account.steps)
  @JoinTable({ 
    name: 'tbl_step_accounts',
    joinColumn: {
      name: 'step_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'account_id',
      referencedColumnName: 'id',
    }
  })
  accounts: Account[];


  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.step_name !== undefined) this.step_name = obj.step_name;
    // if (obj.serial_number !== undefined) this.serial_number = obj.serial_number;
    if (obj.department !== undefined) this.department = obj.department;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.division !== undefined) this.division = obj.division;
    if (obj.accounts !== undefined) this.accounts = obj.accounts;
    return this;
  }
}
