import { MailerModule } from "@nestjs-modules/mailer";
import { Module } from "@nestjs/common";
import { MailService } from "./mail.service";
import {ConfigModule, ConfigService } from '@nestjs/config';


@Module({
  imports: [
    ConfigModule, // Ensure ConfigModule is imported
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        transport: {
          host: "smtp.gmail.com",
          port: 587,
          secure: false,
          auth: {
            user: configService.get<string>("IDMS_MAIL_ID"),
            pass: configService.get<string>("IDMS_MAIL_APP_PASSWORD"),
          },
        },
      }),
      inject: [ConfigService], // Inject ConfigService
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})

export class MailModule {}
