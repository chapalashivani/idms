import {
  AuditLog,
  FileAudit,
  LoginAudit,
  MailAudit,
} from "src/common/entities/audit.entity";
import { Department } from "src/common/entities/department.entity";
import { FolderAccess } from "src/common/entities/file_access.entity";
import { UserGroup } from "src/common/entities/group.entity";
import { Role } from "src/common/entities/role.entity";
import { Team, UserTeam } from "src/common/entities/team.entity";
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";

@Entity("tbl_account")
@Unique(["email"])
export class Account {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  account_name: string;

  @Column()
  user_name: string;

  @Column()
  email: string;

  @Column({ default: "inactive" })
  status: "active" | "inactive";

  @Column()
  client: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => AuditLog, (auditLog) => auditLog.account)
  auditLogs: AuditLog[];

  @OneToMany(() => LoginAudit, (loginAudit) => loginAudit.account)
  loginAudits: LoginAudit[];

  @ManyToOne(() => Role, { onDelete: "SET NULL" })
  role: Role;

  @OneToMany(() => FolderAccess, (folderAccess) => folderAccess.account)
  folderAccesses: FolderAccess;

  @OneToMany(() => FileAudit, (fileAudit) => fileAudit.account)
  fileAudits: FileAudit;

  @OneToMany(() => MailAudit, (mailAudit) => mailAudit.account)
  mailAudits: MailAudit;

  @ManyToMany(() => Department, (department) => department.accounts)
  departments: Department[];

  @OneToMany(() => UserGroup, (userGroup) => userGroup.user)
  userGroups: UserGroup[];

  @OneToMany(() => UserTeam, (userTeam) => userTeam.user)
  userTeams: UserTeam[];

  @OneToMany(() => Team, (team) => team.lead)
  leadTeams: Team[];

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.account_name !== undefined) this.account_name = obj.account_name;
    if (obj.user_name !== undefined) this.user_name = obj.user_name;
    if (obj.client !== undefined) this.client = obj.client;
    if (obj.email !== undefined) this.email = obj.email;
    if (obj.status !== undefined) this.status = obj.status;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.auditLogs !== undefined) this.auditLogs = obj.auditLogs;
    if (obj.loginAudits !== undefined) this.loginAudits = obj.loginAudits;
    if (obj.role !== undefined) this.role = obj.role;
    if (obj.folderAccesses !== undefined)
      this.folderAccesses = obj.folderAccesses;
    if (obj.fileAudits !== undefined) this.fileAudits = obj.fileAudits;
    if (obj.mailAudits !== undefined) this.mailAudits = obj.mailAudits;
    if (obj.departments !== undefined) this.departments = obj.departments;
    if (obj.userGroups !== undefined) this.userGroups = obj.userGroups;
    if (obj.userTeams !== undefined) this.userTeams = obj.userTeams;
    if (obj.leadTeams !== undefined) this.leadTeams = obj.leadTeams;

    return this;
  }
}
