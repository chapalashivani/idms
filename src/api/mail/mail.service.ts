import { MailerService } from "@nestjs-modules/mailer";
import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";
import handlebars from "handlebars";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { AuditType } from "src/common/entities/audit.entity";
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private eventEmitter: EventEmitter2,
    private readonly configService: ConfigService,
  ) { }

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
        from: `"${this.configService.get<string>("FROM_EMAIL")}" <${this.configService.get<string>("MAIL_ID")}>`,
        to: user.email,
        subject: "IDMS: Login Password",
        html: html,
      });

      const action = `Password has been sent via email to ${user.name}`
      this.eventEmitter.emit('event.data.audit', {
        action: action,
        created_by: user.id,
        audit_type: AuditType.MAIL
      });
      return info;
    } catch (error) {
      const action = `Error sending password email: ${error}`
      this.eventEmitter.emit('event.data.mailAudit', {
        action: action,
        created_by: user.id,
        audit_type: AuditType.MAIL
      });
      throw error;
    }
  }

  async sendOtp(user: any, otp: string, exp_min: any) {
    try {
      const templatePath = path.join(
        __dirname,
        "../../",
        "templates",
        "verify-otp.hbs"
      );
      const source = fs.readFileSync(templatePath, "utf8");
      const template = handlebars.compile(source);
      const html = template({ userName: user.account_name, otp: otp, otpExpireTime: exp_min, logoCid: "companyLogo" });

  
      const info = await this.sendMailer({
        from: `"${this.configService.get<string>("FROM_EMAIL")}" <${this.configService.get<string>("MAIL_ID")}>`,
        to: user.email,
        subject: `IDMS - Your One-Time Password (OTP) for Login Verification`,
        html: html,
        attachments: [
          {
            filename: "idms.png",
            path: path.join(__dirname, "../../../", "assets", "idms.png"),
            cid: "companyLogo",
          },
        ],
      });
      const action = `OTP have send in a mail to ${user.account_name}`
      this.eventEmitter.emit('event.data.mailAudit', {
        action: action,
        created_by: user.id,
        audit_type: AuditType.MAIL
      });
      return info;
    } catch (error) {
      const action = `Error sending otp email: ${error}`
      this.eventEmitter.emit('event.data.mailAudit', {
        action: action,
        created_by: user.id,
        audit_type: AuditType.MAIL
      });
      throw error;
    }
  }

  async shareFolder(user: any, email, message, link, folderOrDocument) {
    try {
      const templatePath = path.join(
        __dirname,
        "../../",
        "templates",
        "shareFolder.hbs"
      );
      const source = fs.readFileSync(templatePath, "utf8");
      const template = handlebars.compile(source);
      const html = template({ user, link, email, message, folderOrDocument });

      const info = await this.sendMailer({
        from: `"${this.configService.get<string>("FROM_EMAIL")}" <${this.configService.get<string>("MAIL_ID")}>`,
        to: email,
        subject: `${folderOrDocument} Shared With You`,
        html: html,
        attachments: [
          {
            filename: "idms.png",
            path: path.join(__dirname, "../../../", "assets", "idms.png"),
            cid: "companyLogo",
          },
        ],
      });

      const action = `Folder shared via email to ${email} by ${user}`;
      this.eventEmitter.emit("event.data.mailAudit", {
        action: action,
        created_by: user.id,
        audit_type: AuditType.MAIL
      });

      return info;
    } catch (error) {
      const action = `Error sharing folder email: ${error}`;
      this.eventEmitter.emit("event.data.mailAudit", {
        action: action,
        created_by: user.id,
        audit_type: AuditType.MAIL
      });
      throw error;
    }
  }

  async sendMailer(data:any) {
    try {
      // console.log('while mail send', `${this.configService.get<string>("FROM_EMAIL")}`)
      // console.log('while mail send', `${this.configService.get<string>("MAIL_ID")}`)
      // console.log('while mail send', `${this.configService.get<string>("MAIL_PASSWORD")}`)
      // console.log('while mail send', `${this.configService.get<string>("MAIL_HOST")}`)
      // console.log('while mail send', `${this.configService.get<string>("MAIL_PORT")}`)

      const transporter = nodemailer.createTransport({
        host: `${this.configService.get<string>("MAIL_HOST")}`,
        port: parseInt(this.configService.get<string>("MAIL_PORT") || '587', 10),
        secure: false,
        auth: {
          user: `${this.configService.get<string>("MAIL_ID")}`,
          pass:`${this.configService.get<string>("MAIL_PASSWORD")}`
        }
      });
      console.log('Email Data:',{
        from: data?.from,
        to: data?.to,
        subject: data?.subject,
      });
      const info = await transporter.sendMail({
        from: data?.from,
        to: data?.to,
        subject: data?.subject,
        html: data?.html,
        attachments:data?.attachments
      });
      console.log('Email sent:', info.messageId);
    } catch (err) {
      console.error('Error sending email:', err);
      throw "Error in sending email"
    }
  }

}
