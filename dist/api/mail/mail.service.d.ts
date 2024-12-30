import { MailerService } from "@nestjs-modules/mailer";
import { EventEmitter2 } from "@nestjs/event-emitter";
export declare class MailService {
    private readonly mailerService;
    private eventEmitter;
    constructor(mailerService: MailerService, eventEmitter: EventEmitter2);
    generatePassword(user: any, randomPassword: string): Promise<any>;
    sendOtp(user: any, otp: string): Promise<any>;
}
