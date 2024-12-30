export declare class ForgotPasswordDto {
    readonly email: string;
}
export declare class VerifyOtpDto {
    readonly email: string;
    otp: string;
}
export declare class SetPasswordDto {
    readonly password: string;
}
export declare class sendOtpDto {
    readonly client: string;
    readonly username: string;
    readonly password: string;
}
