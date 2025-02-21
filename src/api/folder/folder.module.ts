import { Module } from '@nestjs/common';
import { FolderService } from './folder.service';
import { FolderController } from './folder.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { AuthService } from '../auth/auth.service';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';
import { MarkedPageService } from '../marked-page/marked-page.service';
import { MulterModule } from '@nestjs/platform-express';
import { fileFilter } from 'src/utility/file-upload.util';
import { SocketModule } from 'src/api/socket/socket.module';


@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter,
    }),
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
],
  controllers: [FolderController],
  providers: [FolderService,AuthService,MailService,JwtService,MarkedPageService],
})
export class FolderModule {}
