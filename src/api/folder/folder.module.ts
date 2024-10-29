import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FolderController } from "./folder.controller";
import { FolderService } from "./folder.service";
import { FolderFaceSheetEntity, FolderInfoEntity, FolderStructureInfoEntity } from "./entity/folder.entity";
import { JwtService } from "@nestjs/jwt";
import { FileInfoEntity } from "src/api/file/entity/file.entity";
import { FolderNotesEntity } from "./entity/folder.entity";

@Module({
    imports: [ 
        TypeOrmModule.forFeature([FolderStructureInfoEntity, FolderInfoEntity, FileInfoEntity, FolderNotesEntity, FolderFaceSheetEntity]) ],
    controllers: [ FolderController ],
    providers: [ FolderService, JwtService ]
})
export class FolderModule {}