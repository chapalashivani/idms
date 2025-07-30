import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Account } from "../entities/account.entity";
import { AccountDbService } from "./account.db-service";
import { Role } from "../entities/role.entity";
import { RoleDbService } from "./role.db-service";
import { Department } from "../entities/department.entity";
import { DepartmentDbService } from "./department.db-service";
import { PermissionDbService } from "./permission.db-service";
import { Permission } from "../entities/permission.entity";
import { FolderStructureDbService } from "./folder-structure.db-service";
import { FolderPropertiesTableDbService } from "./folder-properties.db-service";
import { EntitySettingsTableDbService } from "./entity-settings.db-service";
import { FolderStructure } from "../entities/folder-structure.entity";
import { FolderPropertiesTable } from "../entities/folder-properties.entity";
import { EntitySettingsTable } from "../entities/entity-settings.entity";
import { Folder } from "../entities/folder.entity";
import { FolderDbService } from "./folder.db-service";
import { Client } from "../entities/client.entity";
import { ClientDbService } from "./client.db-service";
import { FolderNotes } from "../entities/folder-notes.entity";
import { FolderNotesTableDbService } from "./folder-notes.db-service";
import { GroupDbService } from "./group.db-service";
import { Groups } from "../entities/group.entity";
import { FolderType } from "../entities/folder-type.entity";
import { FolderTypeDbService } from "./folder-type.db-service";
import { AuditDbService } from "./audit.db-service";
import { Audit } from "../entities/audit.entity";
import { MarkedPage } from "../entities/marked-page.entity";
import { FileMarksDbService } from "./file-marks.db-service";
import { FileMarks } from "../entities/file-marker.entity";
import { MarkedPageDbService } from "./marked-page.db-service";
import { PageMarker } from "../entities/page-marker.entity";
import { FileTreeSettings } from "../entities/file-tree-settings.entity";
import { FileTreeOptions } from "../entities/file-tree-options.entity";
import { FileTreeSettingsTableDbService } from "./file-tree-settings.db-service";
import { FileTreeOptionsTableDbService } from "./file-tree-options.db-service";
import { FileNavigatorOptionsDbService } from "./file-navigator.db-service";
import { FileNavigatorOptions } from "../entities/file-navigator-options.entity";
import { PageMarkerDbService } from "./page-marker.db-service";
import { DefaultEntitySettingsTable } from "../entities/default-entity-settings.entity";
import { DefaultEntitySettingsDbService } from "./default-entity-settings.db-service";
import { AutomaskTable } from "../entities/automask.entity";
import { AutomaskTableDbService } from "./automask.db-service";
import { SocketSession } from "../entities/socket-session.entity";
import { SocketDbService } from "./socket.db-service";
import { FileOptions } from "../entities/file-options.entity";
import { FileOptionsTableDbService } from "./file-options.db-service";
import { StepsTableDbService } from "./steps.db-service";
import { StepsTable } from "../entities/steps.entity";
import { TaskTable } from "../entities/task.entity";
import { TaskTableDbService } from "./task.db-service";
import { TaskMasterTable } from "../entities/task-master.entity";
import { TaskMasterTableDbService } from "./task-master.db-service";
import { TaskHistoryDbService } from "./task-history.db-service";
import { TaskHistory } from "../entities/task-history.entity";
import { TaskNotes } from "../entities/task-notes.entity";
import { TaskNotesDbService } from "./task-notes.db-service";
import { TeamDbService } from "./team.db-service";
import { TeamTable } from "../entities/team.entity";
import { DivisionDbService } from "./division.db-service";
import { Division } from "../entities/division.entity";
import { TeamMemberDbService } from "./team-member.db-service";
import { TeamMemberTable } from "../entities/team-members.entity";
import { FileProcessingInfo } from "../entities/file-processing-info.entity";
import { FileProcessingInfoDbService } from "./file-processing-info.db-service";
import { LoggerService } from "src/api/logger/logger.service";
import { StatusDbService } from "./status.db-service";
import { Status } from "../entities/status.entity";
import { LossDbService } from "./loss-type.db-service";
import { LossType } from "../entities/loss-type.entity";
import { PdfTimerDbService } from "./pdf-timer.db-service";
import { PdfTimer } from "../entities/pdf-timer.entity";
import { DeletedFolderDbService } from "./deleted-folder.db-service";
import { DeletedFolder } from "../entities/deleted-folder.entity";
import { TaskAuditDbService } from "./task-audit.db-service";
import { TaskAudit } from "../entities/task-audit.entity";
import { Notifications } from "../entities/notifications.entity";
import { NotificationsDbService } from "./notifications.db-service";
import { DashboardDbService } from "./dashboard.db-service";
import { ExceptionDbService } from "./exception.db-service";
import { ExceptionTable } from "../entities/exception.entity";
import { OutlookMail } from "../entities/mail.entity";
import { OutLookMailDbService } from "./outlook-mail.db-service";
import { MailFileProcessingDbService } from "./mail-file-processing.db-service";
import { MailFileProcessingInfo } from "../entities/mail-file-processing-info.entity";
import { DivisionAccountsTable } from "../entities/division-accounts.entity";
import { DivisionAccountsTableDbService } from "./division-account.db-service";

@Module({
    imports: [
        TypeOrmModule.forFeature([
          Account,
          Role,
          Department,
          Permission,
          FolderStructure,
          FolderPropertiesTable,
          EntitySettingsTable,
          Folder,
          Client,
          FolderNotes,
          Groups,
          FolderType,
          Audit,
          FileMarks,
          MarkedPage,
          PageMarker,
          FileTreeSettings,
          FileTreeOptions,
          FileNavigatorOptions,
          DefaultEntitySettingsTable,
          AutomaskTable,
          SocketSession,
          FileOptions,
          StepsTable,
          TaskNotes,
          TaskTable,
          TaskMasterTable,
          TaskHistory,
          TeamTable,
          TeamMemberTable,
          Division,
          FileProcessingInfo,
          PdfTimer,
          Status,
          LossType,
          PdfTimer,
          DeletedFolder,
          TaskAudit,
          Notifications,
          ExceptionTable,
          OutlookMail,
          MailFileProcessingInfo,
          DivisionAccountsTable
        ])],
    providers: [
        I18nIdmsService,
        AccountDbService,
        RoleDbService,
        DepartmentDbService,
        PermissionDbService,
        FolderStructureDbService,
        FolderPropertiesTableDbService,
        EntitySettingsTableDbService,
        FolderDbService,
        ClientDbService,
        FolderNotesTableDbService,
        GroupDbService,
        FolderTypeDbService,
        AuditDbService,
        MarkedPageDbService,
        FileMarksDbService,
        PageMarkerDbService,
        FileTreeSettingsTableDbService,
        FileTreeOptionsTableDbService,
        FileNavigatorOptionsDbService,
        DefaultEntitySettingsDbService,
        AutomaskTableDbService,
        SocketDbService,
        FileOptionsTableDbService,
        StepsTableDbService,
        TaskNotesDbService,
        TaskTableDbService,
        TaskMasterTableDbService,
        TaskHistoryDbService,
        TeamDbService,
        TeamMemberDbService,
        DivisionDbService,
        FileProcessingInfoDbService,
        LoggerService,
        PdfTimerDbService,
        StatusDbService,
        LossDbService,
        PdfTimerDbService,
        DeletedFolderDbService,
        TaskAuditDbService,
        NotificationsDbService,
        DashboardDbService,
        ExceptionDbService,
        OutLookMailDbService,
        MailFileProcessingDbService,
        DivisionAccountsTableDbService
    ],
    exports: [
        I18nIdmsService,
        AccountDbService,
        RoleDbService,
        DepartmentDbService,
        PermissionDbService,
        FolderStructureDbService,
        FolderPropertiesTableDbService,
        EntitySettingsTableDbService,
        FolderDbService,
        ClientDbService,
        FolderNotesTableDbService,
        GroupDbService,
        FolderTypeDbService,
        AuditDbService,
        MarkedPageDbService,
        FileMarksDbService,
        PageMarkerDbService,
        FileTreeSettingsTableDbService,
        FileTreeOptionsTableDbService,
        FileNavigatorOptionsDbService,
        DefaultEntitySettingsDbService,
        AutomaskTableDbService,
        SocketDbService,
        FileOptionsTableDbService,
        StepsTableDbService,
        TaskNotesDbService,
        TaskTableDbService,
        TaskMasterTableDbService,
        TaskHistoryDbService,
        TeamDbService,
        TeamMemberDbService,
        DivisionDbService,
        FileProcessingInfoDbService,
        PdfTimerDbService,
        StatusDbService,
        LossDbService,
        PdfTimerDbService,
        DeletedFolderDbService,
        TaskAuditDbService,
        NotificationsDbService,
        DashboardDbService,
        ExceptionDbService,
        OutLookMailDbService,
        MailFileProcessingDbService,
        DivisionAccountsTableDbService
    ],
})
export class DbServicesModule { }
