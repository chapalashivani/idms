import { AccountEntity } from 'src/api/account/entity/account.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_role_permission')
export class RolePermissionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  permissionName: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
