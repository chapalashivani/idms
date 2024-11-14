import { AccountEntity } from "src/api/account/entity/account.entity";
import { RolePermissionEntity } from "src/api/permission/entity/permission.entity";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("tbl_role")
export class RoleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  role_name: string;

  @Column()
  gid_number: number;

  @ManyToMany(() => RolePermissionEntity)
  @JoinTable({
    name: "role_permissions",
    joinColumn: { name: "role_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "permission_id", referencedColumnName: "id" },
  })
  permissions: RolePermissionEntity[];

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
    if (obj.permissions !== undefined) this.permissions = obj.permissions;
    if (obj.createdBy !== undefined) this.createdBy = obj.createdBy;
    if (obj.updatedBy !== undefined) this.updatedBy = obj.updatedBy;

    return this;
  }
}
