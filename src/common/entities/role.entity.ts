import { Account } from "src/common/entities/account.entity";
import { Permission } from "src/common/entities/permission.entity";
import { Groups } from "./group.entity";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("tbl_role")
export class Role {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  role_name: string;

  @Column()
  gid_number: number;

  @ManyToMany(() => Permission)
  @JoinTable({ 
    name: 'tbl_role_permissions',
    joinColumn: {
      name: 'role_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'permission_id',
      referencedColumnName: 'id',
    },
  })
  permissions: Permission[];

  @ManyToMany(() => Groups)
  @JoinTable({ 
    name: 'tbl_role_group',
    joinColumn: {
      name: 'role_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'group_id',
      referencedColumnName: 'id',
    },
  })
  groups: Groups[];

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

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.role_name !== undefined) this.role_name = obj.role_name;
    if (obj.permissions !== undefined) this.permissions = obj.permissions;
    if (obj.groups !== undefined) this.groups = obj.groups;
    if (obj.gid_number !== undefined) this.gid_number = obj.gid_number;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    
    return this;
  }
}
