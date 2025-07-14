import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { I18nIdmsModule } from "./i18n/i18nIdms.module";
import { AuthModule } from "./auth/auth.module";
import { MailModule } from "./mail/mail.module";
import { AccountModule } from "./account/account.module";
import { DepartmentModule } from "./department/department.module";
import { RoleModule } from "./role/role.module";
import { PermissionModule } from "./permission/permission.module";
import { FolderStructureModule } from "./folder-structure/folder-structure.module";
import { EntitySettingModule } from "./entity-setting/entity-setting.module";
import { FolderModule } from "./folder/folder.module";
import { ClientModule } from "./client/client.module";
import { ElasticSearchModule } from "./elastic-search/elasticsearch.module";
import { MongodbDataModule } from "./mongodb-data/mongodb-data.module";
import { SqlModule } from "./sql/sql.module";
import { FolderNotesModule } from "./folder-notes/folder-notes.module";
import { FolderTypeModule } from "./folder-type/folder-type.module";
import { GroupsModule } from "./groups/groups.module";
import { UploadsModule } from "./uploads/uploads.module";
import { AuditModule } from "./audit/audit.module";
import { FileMarksModule } from "./file-marks/file-marks.module";
import { MarkedPageModule } from "./marked-page/marked-page.module";
import { FileTreeModule } from "./file-tree/file-tree.module";
import { FileNavigatorOptionsModule } from "./file-navigator-options/file-navigator-options.module";
import { PageMarkerModule } from './page-marker/page-marker.module';
import { AutomaskModule } from './automask/automask.module';
import { SocketModule } from "src/api/socket/socket.module";
import { SambaModule } from "./samba/samba.modules";
import { FileSettingsModule } from "./file-settings/file-settings.module";
import { TaskModule } from "./task/task.module";
import { StepsModule } from "./steps/steps.module";
import { TaskMasterModule } from './task-master/task-master.module';
import { TaskNotesModule } from "./task-notes/task-notes.module";
import { TaskHistoryModule } from "./task-history/task-hostory.module";
import { DivisionModule } from './division/division.module';
import { PdfTimerModule } from "./pdf-timer/pdf-timer.module";
import { TeamModule } from "./teams/team.module";
import { StatusModule } from "./status/status.module";
import { LossTypeModule } from "./loss-type/loss-type.module";
import { DeleteFolderModule } from "./deleted-folder/deleted-folder.module";
import { TaskAuditModule } from "./task-audit/task-audit.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { DashboardModule } from "./dashboard/dashboard.module";
import { CronModule } from "./cron/cron.module";
import { TimelineModule } from "./timeline/timeline.module";
import { ExceptionModule } from "./exception/exception.module";


@Module({
  imports: [
    JwtModule,
    I18nIdmsModule,
    MailModule,
    AuthModule,
    AccountModule,
    DepartmentModule,
    RoleModule,
    PermissionModule,
    FolderStructureModule,
    EntitySettingModule,
    FolderModule,
    ClientModule,
    ElasticSearchModule,
    SqlModule,
    FolderNotesModule,
    FolderTypeModule,
    GroupsModule,
    FolderTypeModule,
    UploadsModule,
    // MongodbDataModule,
    UploadsModule,
    AuditModule,
    FileMarksModule,
    UploadsModule,
    MarkedPageModule,
    FileTreeModule,
    FileNavigatorOptionsModule,
    PageMarkerModule,
    AutomaskModule,
    SambaModule,
    FileSettingsModule,
    TaskModule,
    StepsModule,
    TaskMasterModule,
    TaskNotesModule,
    TaskHistoryModule,
    DivisionModule,
    PdfTimerModule,
    TeamModule,
    StatusModule,
    LossTypeModule,
    PdfTimerModule,
    DeleteFolderModule,
    TaskAuditModule,
    NotificationsModule,
    DashboardModule,
    CronModule,
    TimelineModule,
    ExceptionModule
  ],
})
export class ApiModule {}
