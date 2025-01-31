import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("tbl_automask")
export class AutomaskTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: false })
  data: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.data !== undefined) this.data = obj.data;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;

    return this;
  }
}
