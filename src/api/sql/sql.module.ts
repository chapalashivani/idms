import { Module } from '@nestjs/common';
import { SqlService } from './sql.service';
import { SqlController } from './sql.controller';
import { AuthService } from '../auth/auth.service';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';
import { DbServicesModule } from 'src/common/db-services/db-service.module';

@Module({
  imports: [DbServicesModule],
  controllers: [SqlController],
  providers: [SqlService, AuthService, MailService, JwtService],
})
export class SqlModule {}