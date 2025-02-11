import { Account } from 'src/common/entities/account.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EntitySettingsTable } from './entity-settings.entity';

@Entity('tbl_permission')
export class Permission {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  permission_name: string;

  @Column({nullable:true})
  permission_description: string;

  @Column({nullable:true})
  permission_group: string;

  @ManyToOne(() => EntitySettingsTable, (entity_setting) => entity_setting.permissions,{nullable:true})
  entity_setting: EntitySettingsTable[];

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updated_by: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;

  @Column({ type: 'boolean', default: false  })
  is_deleted: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.permission_name !== undefined) this.permission_name = obj.permission_name;
    if (obj.permission_group !== undefined) this.permission_group = obj.permission_group;
    if (obj.permission_description !== undefined) this.permission_description = obj.permission_description;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if(obj.entity_setting !== undefined) this.entity_setting = obj.entity_setting;
    return this;
  }
}
