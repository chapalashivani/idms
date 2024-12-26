import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FolderController } from "./folder.controller";
import { FolderService } from "./folder.service";
import {
  FolderFaceSheet,
  FolderInfo,
  FolderStructureInfo,
  MasterFolder,
} from "src/common/entities/folder.entity";
import { JwtService } from "@nestjs/jwt";
import { FileInfo } from "src/common/entities/file.entity";
import { FolderNotes } from "src/common/entities/folder.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { Account } from "src/common/entities/account.entity";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FolderStructureInfo,
      FolderInfo,
      FileInfo,
      FolderNotes,
      FolderFaceSheet,
      Account,
      MasterFolder,
    ]),
    I18nIdmsModule,
  ],
  controllers: [FolderController],
  providers: [FolderService, JwtService, AuthService, OtpService, MailService],
})
export class FolderModule {}
