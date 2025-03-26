import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Account } from "./account.entity";
import { TeamTable } from "./team.entity";

@Entity("tbl_team_member")
export class TeamMemberTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "boolean", default: false })
  is_admin: boolean;

  @ManyToOne(() => Account, (account) => account.team_member, { onDelete: 'CASCADE' })
	@JoinColumn({ name: 'account_id' })
	account: Account;

	@ManyToOne(() => TeamTable, (team) => team.teamMember, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team: TeamTable;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @Column({ type: "boolean", default: false })
  is_deleted: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.is_admin !== undefined) this.is_admin = obj.is_admin;
    if (obj.account !== undefined) this.account = obj.account;
    if (obj.team !== undefined) this.team = obj.team;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    return this;
  }
}
