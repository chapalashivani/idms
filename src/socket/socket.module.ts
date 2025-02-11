import { Module } from '@nestjs/common';
import { SocketService } from './socket.service';
import { SocketGateway } from './socket.gateway';
import { AccountDbService } from 'src/common/db-services/account.db-service';
import { I18nIdmsService } from 'src/api/i18n/i18nIdms.service';
import { DbServicesModule } from 'src/common/db-services/db-service.module';

@Module({
  imports: [DbServicesModule],
  providers: [SocketGateway, SocketService, I18nIdmsService],
  exports: [SocketService]
})
export class SocketModule {}
