import { Module } from '@nestjs/common';
import { SocketService } from './socket.service';
import { SocketGateway } from './socket.gateway';
import { AccountDbService } from 'src/common/db-services/account.db-service';
import { I18nIdmsService } from 'src/api/i18n/i18nIdms.service';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { SocketSession } from 'src/common/entities/socket-session.entity';
import { SocketDbService } from 'src/common/db-services/socket.db-service';

@Module({
  imports: [DbServicesModule],
  providers: [SocketGateway, SocketService, I18nIdmsService],
  exports: [SocketGateway, SocketService]
})
export class SocketModule {}
