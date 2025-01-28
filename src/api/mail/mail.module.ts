import { MailerModule } from "@nestjs-modules/mailer";
import { Module } from "@nestjs/common";
import { MailService } from "./mail.service";
import { ConfigModule, ConfigService } from "@nestjs/config";

@Module({
  imports: [
    ConfigModule, // Ensure ConfigModule is imported
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>("MAIL_HOST"),
          port: configService.get<number>("MAIL_PORT"),
          secure: false,
          auth: {
            user: configService.get<string>("MAIL_ID"),
            pass: configService.get<string>("MAIL_PASSWORD"),
          },
          pool: true,
        },
      }),
      inject: [ConfigService], // Inject ConfigService
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
