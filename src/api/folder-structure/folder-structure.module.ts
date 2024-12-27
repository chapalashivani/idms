import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { FolderStructureController } from "./folder-structure.controller";
import { FolderStructureService } from "./folder-structure.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";


@Module({

    imports: [
        DbServicesModule,
        I18nIdmsModule
    ],
    controllers: [FolderStructureController],
    providers: [ FolderStructureService ]

})
export class FolderStructureModule {}