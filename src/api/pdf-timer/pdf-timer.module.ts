import { Module } from "@nestjs/common";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { JwtService } from "@nestjs/jwt";
import { MailService } from "../mail/mail.service";
import { AuthService } from "../auth/auth.service";
import { TaskHistoryService } from "../task-history/task-history.service";
import { TaskHistoryModule } from "../task-history/task-hostory.module";
import { PdfTimerController } from "./pdf-timer.controller";
import { PdfTimerService } from "./pdf-timer.service";
import { SocketModule } from "../socket/socket.module";

@Module({
  imports: [DbServicesModule, I18nIdmsModule, TaskHistoryModule,SocketModule],
  controllers: [PdfTimerController],
  providers: [
    PdfTimerService,
    AuthService,
    MailService,
    JwtService,
    TaskHistoryService,
    
  ],
})
export class PdfTimerModule {}
