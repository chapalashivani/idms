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

  @Column('simple-array')
  permission: string[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => AccountEntity)
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity)
  updatedBy: AccountEntity;
}
