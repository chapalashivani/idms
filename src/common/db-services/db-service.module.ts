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
import { DrawerOptions } from "../entities/drawer-option.entity";
import { DrawerSettings } from "../entities/drawer-settings.entity";
import { FileOptions } from "../entities/file-options.entity";
import { FileSettings } from "../entities/file-settings.entity";
import { DrawerOptionsTableDbService } from "./drawer-options.db-service";
import { DrawerSettingsTableDbService } from "./drawer-settings.db-service";
import { FileOptionsTableDbService } from "./file-options.db-service";
import { FileSettingsTableDbService } from "./file-settings.db-service";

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
          DrawerOptions,
          DrawerSettings,
          FileOptions,
          FileSettings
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
        DrawerOptionsTableDbService,
        DrawerSettingsTableDbService,
        FileOptionsTableDbService,
        FileSettingsTableDbService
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
        DrawerOptionsTableDbService,
        DrawerSettingsTableDbService,
        FileOptionsTableDbService,
        FileSettingsTableDbService
    ],
})
export class DbServicesModule { }
