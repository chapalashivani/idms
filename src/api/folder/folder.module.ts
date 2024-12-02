import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FolderController } from "./folder.controller";
import { FolderService } from "./folder.service";
import {
  FolderFaceSheetEntity,
  FolderInfoEntity,
  FolderStructureInfoEntity,
  MasterFolderEntity,
} from "./entity/folder.entity";
import { JwtService } from "@nestjs/jwt";
import { FileInfoEntity } from "src/api/file/entity/file.entity";
import { FolderNotesEntity } from "./entity/folder.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { AccountEntity } from "../account/entity/account.entity";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FolderStructureInfoEntity,
      FolderInfoEntity,
      FileInfoEntity,
      FolderNotesEntity,
      FolderFaceSheetEntity,
      AccountEntity,
      MasterFolderEntity,
    ]),
    I18nIdmsModule,
  ],
  controllers: [FolderController],
  providers: [FolderService, JwtService, AuthService, OtpService, MailService],
})
export class FolderModule {}
