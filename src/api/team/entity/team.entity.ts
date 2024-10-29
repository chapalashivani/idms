import { AccountEntity } from 'src/api/account/entity/account.entity';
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
export class TeamEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  team_name: string;

  @Column()
  team_description: string;

  @OneToMany(() => UserTeamEntity, (userTeam) => userTeam.team)
  userTeams: UserTeamEntity[];

  @ManyToOne(() => AccountEntity, (account) => account.leadTeams, {
    nullable: false,
  })
  lead: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => AccountEntity, { nullable: true, onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { nullable: true, onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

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
export class UserTeamEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TeamEntity, (team) => team.userTeams, {
    onDelete: 'CASCADE',
  })
  team: TeamEntity;

  @ManyToOne(() => AccountEntity, (account) => account.userTeams, {
    onDelete: 'CASCADE',
  })
  user: AccountEntity;

  @ManyToOne(() => AccountEntity, { nullable: true, onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { nullable: true, onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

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
