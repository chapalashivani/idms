import { MailerService } from "@nestjs-modules/mailer";
import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";
import handlebars from "handlebars";
import { EventEmitter2 } from "@nestjs/event-emitter";

@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private eventEmitter: EventEmitter2
  ) {}

  async generatePassword(user: any, randomPassword: string) {
    try {
      const templatePath = path.join(
        __dirname,
        "../../",
        "templates",
        "password-reset.hbs"
      );
      const source = fs.readFileSync(templatePath, "utf8");
      const template = handlebars.compile(source);

      const html = template({ name: user.account_name, password: randomPassword });

      const info = await this.mailerService.sendMail({
        to: user.email,
        subject: "IDMS: Login Password",
        html: html,
      });

      const action = `Password have send in a mail to ${user.name}`
      this.eventEmitter.emit('event.data.mailAudit', {
        action: action,
        account: user
      });
      return info;
    } catch (error) {
			const action = `Error sending password email: ${error}`
      this.eventEmitter.emit('event.data.mailAudit', {
        action: action,
        account: user
      });
      throw error;
    }
  }

  async sendOtp(user: any, otp: string) {
    try {
      const templatePath = path.join(
        __dirname,
        "../../",
        "templates",
        "otp.template.hbs"
      );
      const source = fs.readFileSync(templatePath, "utf8");
      const template = handlebars.compile(source);
      const html = template({ otp });

      const info = await this.mailerService.sendMail({
        to: user.email,
        subject: `Your OTP Password`,
        html: html,
      });
			// const action = `OTP have send in a mail to ${user.account_name}`
      // this.eventEmitter.emit('event.data.mailAudit', {
      //   action: action,
      //   account: user
      // });
      return info;
    } catch (error) {
			const action = `Error sending otp email: ${error}`
      this.eventEmitter.emit('event.data.mailAudit', {
        action: action,
        account: user
      });
      throw error;
    }
  }
}
