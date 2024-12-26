import { Account } from "src/common/entities/account.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_group')
export class Group {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: 'usergroup_name' })
  usergroupName: string;

  @Column('simple-array', { name: 'usergroup_permission' })
  usergroupPermission: string[]; 

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;

  @OneToMany(() => UserGroup, (userGroup) => userGroup.group)
  userGroups: UserGroup[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

@Entity('tbl_user_group')
export class UserGroup {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @ManyToOne(() => Account, (account) => account.userGroups, { onDelete: 'CASCADE' })
  user: Account;

  @ManyToOne(() => Group, (group) => group.userGroups, { onDelete: 'CASCADE' })
  group: Group;

  @CreateDateColumn()
  created_at: Date;  

  @UpdateDateColumn()
  updated_at: Date;  
}