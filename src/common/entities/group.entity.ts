import { Account } from "src/common/entities/account.entity";
import { Permission } from "src/common/entities/permission.entity";
import { Role } from "./role.entity";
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

@Entity("tbl_group")
export class Groups {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  group_name: string;

  @ManyToMany(() => Account,account => account.groups)
  @JoinTable({ 
    name: 'tbl_group_users',
    joinColumn: {
      name: 'group_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'user_id',
      referencedColumnName: 'id',
    },
  })
  users: Account[];

  @ManyToMany(() => Role)
  @JoinTable({ 
    name: 'tbl_group_roles',
    joinColumn: {
      name: 'group_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'role_id',
      referencedColumnName: 'id',
    },
  })
  roles: Role[];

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

  @ManyToOne(()=>Account)
  deleted_by: Account;

  @Column({ type: 'boolean', default: false  })
  is_deleted: boolean;

  @Column({ type: 'boolean', default: false  })
  is_universal: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.group_name !== undefined) this.group_name = obj.group_name;
    if (obj.roles !== undefined) this.roles = obj.roles;
    if (obj.users !== undefined) this.users = obj.users;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.is_universal !== undefined) this.is_universal = obj.is_universal;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    return this;
  }
}
