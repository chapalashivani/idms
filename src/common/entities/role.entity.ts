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

  @Column({ type: 'boolean', default: true  })
  is_active: boolean;

  @Column({ type: 'boolean', default: false  })
  is_deleted: boolean;

  @Column({ type: 'boolean', default: false  })
  is_universal: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.role_name !== undefined) this.role_name = obj.role_name;
    if (obj.permissions !== undefined) this.permissions = obj.permissions;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.is_universal !== undefined) this.is_universal = obj.is_universal;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    return this;
  }
}
