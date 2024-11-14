import {
  AuditLogEntity,
  FileAuditEntity,
  LoginAuditEntity,
  MailAuditEntity,
} from "src/api/audit/entity/audit.entity";
import { DepartmentEntity } from "src/api/department/entity/department.entity";
import { FolderAccessEntity } from "src/api/file_access/entity/file_access.entity";
import { UserGroupEntity } from "src/api/group/entity/group.entity";
import { RoleEntity } from "src/api/role/entity/role.entity";
import { TeamEntity, UserTeamEntity } from "src/api/team/entity/team.entity";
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
export class AccountEntity {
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

  @OneToMany(() => AuditLogEntity, (auditLog) => auditLog.account)
  auditLogs: AuditLogEntity[];

  @OneToMany(() => LoginAuditEntity, (loginAudit) => loginAudit.account)
  loginAudits: LoginAuditEntity[];

  @ManyToOne(() => RoleEntity, { onDelete: "SET NULL" })
  role: RoleEntity;

  @OneToMany(() => FolderAccessEntity, (folderAccess) => folderAccess.account)
  folderAccesses: FolderAccessEntity;

  @OneToMany(() => FileAuditEntity, (fileAudit) => fileAudit.account)
  fileAudits: FileAuditEntity;

  @OneToMany(() => MailAuditEntity, (mailAudit) => mailAudit.account)
  mailAudits: MailAuditEntity;

  @ManyToMany(() => DepartmentEntity, (department) => department.accounts)
  departments: DepartmentEntity[];

  @OneToMany(() => UserGroupEntity, (userGroup) => userGroup.user)
  userGroups: UserGroupEntity[];

  @OneToMany(() => UserTeamEntity, (userTeam) => userTeam.user)
  userTeams: UserTeamEntity[];

  @OneToMany(() => TeamEntity, (team) => team.lead)
  leadTeams: TeamEntity[];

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
