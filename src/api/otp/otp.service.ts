import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import * as nodemailer from 'nodemailer';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class OtpService {

    constructor(
        private readonly configService: ConfigService
    ){}
    private otpStore = new Map<string, { otp: string; expiresAt: Date }>();

    generateOtp(email: string): string {
        const otp = randomBytes(3).toString('hex'); // 6-character OTP
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes
        this.otpStore.set(email, { otp, expiresAt });
        return otp;
    }

    validateOtp(email: string, otp: string): boolean {
        const storedOtp = this.otpStore.get(email);
        // console.log('storedOTP: ',storedOtp)
        if (!storedOtp) return false;
        const { otp: storedCode, expiresAt } = storedOtp;
        if (storedCode === otp && new Date() < expiresAt) {
            this.otpStore.delete(email); // OTP is valid, remove it after use
            return true;
        }
        return false;
    }

    async sendOtp(email: string, otp: string): Promise<void> {

        const transporter = nodemailer.createTransport({
            service: 'gmail', // Use your email service provider
            auth: {
                user: this.configService.get<string>('IDMS_MAIL_ID'),
                pass: this.configService.get<string>('IDMS_MAIL_APP_PASSWORD')
            },
        });

        const templatePath = path.join(__dirname, 'otp.template.html');
        let emailTemplate = fs.readFileSync(templatePath, 'utf-8');
        // console.log('otp: ', otp)
        emailTemplate = emailTemplate.replace('{{ otp }}', otp);

        await transporter.sendMail({
            from: this.configService.get<string>('IDMS_MAIL_ID'),
            to: email,
            subject: 'IDMS login OTP Code',
            // text: `Your OTP code to login into IDMS website is ${otp}. It is valid for 5 minutes.`,
            html: emailTemplate
        });
    }
}
