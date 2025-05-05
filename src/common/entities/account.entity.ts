import { Department } from "src/common/entities/department.entity";
import { Role } from "src/common/entities/role.entity";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { SocketSession } from "./socket-session.entity";
import { TeamMemberTable } from "./team-members.entity";

@Entity("tbl_account")
@Unique(["email"])
export class Account {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({nullable:false})
  account_name: string;

  @Column({nullable:false})
  user_name: string;

  @Column({nullable:false})
  email: string;

  @Column({nullable:true})
  otp: string;

  @Column({ type: 'timestamp', nullable: true })
  otp_expired_at: Date;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false  })
  is_deleted: boolean;

  @Column({ type: 'varchar',nullable:true})
  time_zone: string;

  @Column({default:"en"})
  language: string;

  @Column({nullable:false})
  client: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;


  @ManyToOne(() => Role, { onDelete: "SET NULL" })
  role: Role;


  @ManyToMany(() => Department)
  @JoinTable({ 
    name: 'tbl_account_department',
    joinColumn: {
      name: 'account_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'department_id',
      referencedColumnName: 'id',
    },
  })
  departments: Department[];


  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  created_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  updated_by: Account;

  @OneToMany(() => SocketSession, (session) => session.user)
  socket_session: SocketSession[];

  @OneToMany(() => TeamMemberTable, (team) => team.account, { onDelete: 'CASCADE' })
  team_member: TeamMemberTable;
  
  @Column({ type: 'boolean', default: false  })
  is_first_login: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.account_name !== undefined) this.account_name = obj.account_name;
    if (obj.otp !== undefined) this.otp = obj.otp;
    if (obj.user_name !== undefined) this.user_name = obj.user_name;
    if (obj.client !== undefined) this.client = obj.client;
    if (obj.email !== undefined) this.email = obj.email;
    if (obj.otp !== undefined) this.otp = obj.otp;
    if (obj.otp_expired_at !== undefined) this.otp_expired_at = obj.otp_expired_at;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.role !== undefined) this.role = obj.role;
    if (obj.departments !== undefined) this.departments = obj.departments;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.time_zone !== undefined) this.time_zone = obj.time_zone;
    if (obj.team_member !== undefined) this.team_member = obj.team_member;
    if (obj.is_first_login !== undefined) this.is_first_login = obj.is_first_login;

    return this;
  }
}
