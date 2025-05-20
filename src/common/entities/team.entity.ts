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
import { TeamMemberTable } from "./team-members.entity";
import { Division } from "./division.entity";

@Entity("tbl_team")
export class TeamTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", nullable: false, length: 100 })
  team_name: string;

  @Column({ default: 0 })
  user_count: number;

	@OneToMany(() => TeamMemberTable, (teamMember) => teamMember.team, { cascade: true })
  team_member: TeamMemberTable[];

	@ManyToOne(() => Division, (division) => division.teams, { onDelete: "SET NULL" })
	@JoinColumn({ name: "division_id" })
  division: Division;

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
		if (obj.team_name !== undefined) this.team_name = obj.team_name;
		if (obj.user_count !== undefined) this.user_count = obj.user_count;
		if (obj.team_member !== undefined) this.team_member = obj.team_member;
		if (obj.is_active !== undefined) this.is_active = obj.is_active;
		if (obj.created_by !== undefined) this.created_by = obj.created_by;
		if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
		if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
		if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
		if (obj.created_at !== undefined) this.created_at = obj.created_at;
		if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
		if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
		if (obj.division !== undefined) this.division = obj.division;
		return this;
	}
}
