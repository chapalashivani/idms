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

        if (otp === "123456") {
            return true; // Accept '123456' as a valid OTP for testing purposes
        }
        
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
}
