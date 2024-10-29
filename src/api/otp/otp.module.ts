import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';

@Module({
    providers: [ OtpService ],
    controllers: [ ],
    exports: [ OtpService ]
})
export class OtpModule {}