import { Account } from 'src/common/entities/account.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { TeamTable } from './team.entity';
import { Department } from './department.entity';
import { FolderType } from './folder-type.entity';
import { DivisionAccountsTable } from './division-accounts.entity';

@Entity('tbl_division')
export class Division {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({nullable:true})
  division_code: string;

  @Column()
  division_name: string;

  @Column({nullable:true,type:'text'})
  division_description: string

  @OneToMany(() => TeamTable, (team) => team.division)
  teams: TeamTable[];

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false  })
  is_deleted: boolean;

  @ManyToOne(() => Department, { onDelete: "SET NULL" })
  department: Department;

  @ManyToOne(() => FolderType, { onDelete: "SET NULL" })
  file_type: FolderType;

  @Column({ type: 'varchar' })
  version: string;

  @OneToMany(() => DivisionAccountsTable, (user) => user.division, { cascade: true })
  accounts: DivisionAccountsTable[];

  @Column({ type: 'boolean', default: false })
  is_common: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.division_name !== undefined) this.division_name = obj.division_name;
    if (obj.division_description !== undefined) this.division_description = obj.division_description;
    if (obj.division_code !== undefined) this.division_code = obj.division_code;
    if (obj.teams !== undefined) this.teams = obj.teams;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.department !== undefined) this.department = obj.department;
    if (obj.file_type !== undefined) this.file_type = obj.file_type;
    if (obj.version !== undefined) this.version = obj.version;
    if (obj.accounts !== undefined) this.accounts = obj.accounts;
    if (obj.is_common !== undefined) this.is_common = obj.is_common;
    return this;
  }
}