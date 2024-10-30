import { AccountEntity } from 'src/api/account/entity/account.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_role')
export class RoleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  role_name: string;

  // @Column('simple-array',{ default: [] })
  // permission: string[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => AccountEntity)
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity)
  updatedBy: AccountEntity;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.role_name !== undefined) this.role_name = obj.role_name;
    if (obj.createdBy !== undefined) this.createdBy = obj.createdBy;
    if (obj.updatedBy !== undefined) this.updatedBy = obj.updatedBy;

    return this;
  }
}
