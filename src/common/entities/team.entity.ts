import { Account } from 'src/common/entities/account.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_team')
@Unique(['team_name'])
export class Team {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  team_name: string;

  @Column()
  team_description: string;

  @OneToMany(() => UserTeam, (userTeam) => userTeam.team)
  userTeams: UserTeam[];

  @ManyToOne(() => Account, (account) => account.leadTeams, {
    nullable: false,
  })
  lead: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => Account, { nullable: true, onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { nullable: true, onDelete: 'SET NULL' })
  updatedBy: Account;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.team_name !== undefined) this.team_name = obj.team_name;
    if (obj.team_description !== undefined) this.team_description = obj.team_description;
    if (obj.lead !== undefined) this.lead = obj.lead;
    if (obj.createdBy !== undefined) this.createdBy = obj.createdBy;
    if (obj.updatedBy !== undefined) this.updatedBy = obj.updatedBy;

    return this;
  }
}

@Entity('tbl_user_team')
export class UserTeam {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @ManyToOne(() => Team, (team) => team.userTeams, {
    onDelete: 'CASCADE',
  })
  team: Team;

  @ManyToOne(() => Account, (account) => account.userTeams, {
    onDelete: 'CASCADE',
  })
  user: Account;

  @ManyToOne(() => Account, { nullable: true, onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { nullable: true, onDelete: 'SET NULL' })
  updatedBy: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.team !== undefined) this.team = obj.team;
    if (obj.user !== undefined) this.user = obj.user;
    if (obj.createdBy !== undefined) this.createdBy = obj.createdBy;
    if (obj.updatedBy !== undefined) this.updatedBy = obj.updatedBy;

    return this;
  }
}
