import { AccountEntity } from "src/api/account/entity/account.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_group')
export class GroupEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'usergroup_name' })
  usergroupName: string;

  @Column('simple-array', { name: 'usergroup_permission' })
  usergroupPermission: string[]; 

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @OneToMany(() => UserGroupEntity, (userGroup) => userGroup.group)
  userGroups: UserGroupEntity[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

@Entity('tbl_user_group')
export class UserGroupEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => AccountEntity, (account) => account.userGroups, { onDelete: 'CASCADE' })
  user: AccountEntity;

  @ManyToOne(() => GroupEntity, (group) => group.userGroups, { onDelete: 'CASCADE' })
  group: GroupEntity;

  @CreateDateColumn()
  created_at: Date;  

  @UpdateDateColumn()
  updated_at: Date;  
}