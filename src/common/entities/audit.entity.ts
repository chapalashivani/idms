import { audit } from 'rxjs';
import { Account } from 'src/common/entities/account.entity';
import { FileInfo } from 'src/common/entities/file.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_audit')
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  action: string;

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

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.action !== undefined) this.action = obj.action;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;

    return this;
  }
}