import { Account } from 'src/common/entities/account.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_permission')
export class Permission {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  permission_name: string;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.permission_name !== undefined) this.permission_name = obj.permission_name;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updatedBy !== undefined) this.updatedBy = obj.updatedBy;

    return this;
  }
}
