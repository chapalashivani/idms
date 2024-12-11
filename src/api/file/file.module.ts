import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileInfoEntity, TempFileEntity } from "./entity/file.entity";
import {
  FolderInfoEntity,
  FolderStructureInfoEntity,
  MasterFolderEntity,
} from "src/api/folder/entity/folder.entity";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { FileNotesEntity } from "./entity/file.entity";
import { MulterModule } from "@nestjs/platform-express";
import { fileFilter } from "src/utility/file-upload.util";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";
import { AccountEntity } from "../account/entity/account.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { FolderConfigEntity } from "../folder_config/entity/folder_config.entity";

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
      AccountEntity,
      FolderStructureInfoEntity,
      MasterFolderEntity,
      FolderConfigEntity,
      TempFileEntity,
    ]),
    I18nIdmsModule,
  ],
  controllers: [FileController],
  providers: [FileService, JwtService, AuthService, OtpService, MailService],
})
export class FileModule {}
