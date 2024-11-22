import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileInfoEntity } from "./entity/file.entity";
import { FolderInfoEntity } from "src/api/folder/entity/folder.entity";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { FileNotesEntity } from "./entity/file.entity";
import { MulterModule } from "@nestjs/platform-express";
import { fileFilter } from "src/utility/file-upload.util";

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter,
    }),
    TypeOrmModule.forFeature([
      FileInfoEntity,
      FolderInfoEntity,
      FileNotesEntity,
    ]),
  ],
  controllers: [FileController],
  providers: [FileService],
})
export class FileModule {}
