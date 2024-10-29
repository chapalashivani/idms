import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileInfoEntity } from "./entity/file.entity";
import { FolderInfoEntity } from "src/api/folder/entity/folder.entity";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { FileNotesEntity } from "./entity/file.entity";

@Module({
    imports: [ TypeOrmModule.forFeature([ FileInfoEntity, FolderInfoEntity, FileNotesEntity ]) ],
    controllers: [ FileController ],
    providers: [ FileService ]
})
export class FileModule {}