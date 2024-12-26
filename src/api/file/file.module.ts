import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileInfo, TempFile } from "src/common/entities/file.entity";
import {
  FolderInfo,
  FolderStructureInfo,
  MasterFolder,
} from "src/common/entities/folder.entity";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { FileNotes } from "src/common/entities/file.entity";
import { MulterModule } from "@nestjs/platform-express";
import { fileFilter } from "src/utility/file-upload.util";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";
import { Account } from "src/common/entities/account.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { FolderConfig } from "src/common/entities/folder_config.entity";

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter,
    }),
    TypeOrmModule.forFeature([
      FileInfo,
      FolderInfo,
      FileNotes,
      Account,
      FolderStructureInfo,
      MasterFolder,
      FolderConfig,
      TempFile,
    ]),
    I18nIdmsModule,
  ],
  controllers: [FileController],
  providers: [FileService, JwtService, AuthService, OtpService, MailService],
})
export class FileModule {}
