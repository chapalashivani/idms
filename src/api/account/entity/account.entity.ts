import {
  AuditLogEntity,
  FileAuditEntity,
  LoginAuditEntity,
} from 'src/api/audit/entity/audit.entity';
import {
  DepartmentEntity,
  UserDepartmentEntity,
} from 'src/api/department/entity/department.entity';
import { FolderAccessEntity } from 'src/api/file_access/entity/file_access.entity';
import { UserGroupEntity } from 'src/api/group/entity/group.entity';
import { RoleEntity } from 'src/api/role/entity/role.entity';
import { TeamEntity, UserTeamEntity } from 'src/api/team/entity/team.entity';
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

@Entity('tbl_account')
@Unique(['email'])
export class AccountEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  account_name: string;

  @Column()
  email: string;

  @Column({ default: 'inactive' })
  status: 'active' | 'inactive';

  @CreateDateColumn()
  dateCreated: Date;

  @UpdateDateColumn()
  dateModified: Date;

  @OneToMany(() => AuditLogEntity, (auditLog) => auditLog.account)
  auditLogs: AuditLogEntity[];

  @OneToMany(() => LoginAuditEntity, (loginAudit) => loginAudit.account)
  loginAudits: LoginAuditEntity[];

  @ManyToOne(() => RoleEntity, { onDelete: 'SET NULL' })
  role: RoleEntity;

  @OneToMany(() => FolderAccessEntity, (folderAccess) => folderAccess.account)
  folderAccesses: FolderAccessEntity;

  @OneToMany(() => FileAuditEntity, (fileAudit) => fileAudit.account)
  fileAudits: FileAuditEntity;

  @OneToMany(
    () => UserDepartmentEntity,
    (userDepartment) => userDepartment.account,
  )
  userDepartments: DepartmentEntity;

  @OneToMany(() => UserGroupEntity, (userGroup) => userGroup.user)
  userGroups: UserGroupEntity[];

  @OneToMany(() => UserTeamEntity, (userTeam) => userTeam.user)
  userTeams: UserTeamEntity[];

  @OneToMany(() => TeamEntity, (team) => team.lead)
  leadTeams: TeamEntity[];

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.account_name !== undefined) this.account_name = obj.account_name;
    if (obj.email !== undefined) this.email = obj.email;
    if (obj.status !== undefined) this.status = obj.status;
    if (obj.dateCreated !== undefined) this.dateCreated = obj.dateCreated;
    if (obj.dateModified !== undefined) this.dateModified = obj.dateModified;
    if (obj.auditLogs !== undefined) this.auditLogs = obj.auditLogs;
    if (obj.loginAudits !== undefined) this.loginAudits = obj.loginAudits;
    if (obj.role !== undefined) this.role = obj.role;
    if (obj.folderAccesses !== undefined)
      this.folderAccesses = obj.folderAccesses;
    if (obj.fileAudits !== undefined) this.fileAudits = obj.fileAudits;
    if (obj.userDepartments !== undefined)
      this.userDepartments = obj.userDepartments;
    if (obj.userGroups !== undefined) this.userGroups = obj.userGroups;
    if (obj.userTeams !== undefined) this.userTeams = obj.userTeams;
    if (obj.leadTeams !== undefined) this.leadTeams = obj.leadTeams;

    return this;
  }
}
