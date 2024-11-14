// import {
//   Controller,
//   Post,
//   Body,
//   HttpException,
//   HttpStatus,
//   HttpCode,
//   UseGuards,
// } from "@nestjs/common";
// import { LdapService } from "./ldap.service";
// import { AdminUserDetailsDTO, LoginDTO } from "./dto/ldap.dto";
// import { ApiSecretGuard } from "src/api/auth/api-secret.guard";
// import { OtpService } from "src/api/otp/otp.service";
// import { JwtService } from "@nestjs/jwt";
// import { ConfigService } from "@nestjs/config";
// import * as crypto from "crypto";
// import { RedisService } from "../redis/redis.service";

// @UseGuards(ApiSecretGuard)
// @Controller("ldap")
// export class LdapController {
//   constructor(
//     private readonly ldapService: LdapService,
//     private readonly otpService: OtpService,
//     private readonly jwtService: JwtService,
//     private readonly configService: ConfigService,
//     private readonly redisService: RedisService
//   ) {}

//   // Encryption method
//   private encryptToken(token: string): string {
//     const encryptionKey = this.configService.get<string>("JWT_ENCRYPTION_KEY");
//     if (!encryptionKey) {
//       throw new Error("Encryption key is not present in the environment");
//     }

//     const iv = crypto.randomBytes(16);
//     const cipher = crypto.createCipheriv(
//       "aes-256-cbc",
//       Buffer.from(encryptionKey, "hex"),
//       iv
//     );

//     let encrypted = cipher.update(token, "utf-8", "hex");
//     encrypted += cipher.final("hex");

//     return `${iv.toString("hex")}:${encrypted}`;
//   }

//   @HttpCode(HttpStatus.OK)
//   @Post("addAdminUser")
//   async addAdminUser(@Body() adminUserDetails: AdminUserDetailsDTO) {
//     try {
//       await this.ldapService.addAdminUserToLdap(adminUserDetails);
//       return {
//         message: "Admin user created successfully",
//         status: HttpStatus.OK,
//       };
//     } catch (error) {
//       throw new HttpException(
//         `Failed to create Admin user: ${error.message}`,
//         HttpStatus.INTERNAL_SERVER_ERROR
//       );
//     }
//   }

//   @HttpCode(HttpStatus.OK)
//   @Post("login")
//   async login(@Body() loginDetails: LoginDTO) {
//     try {
//       const { email, password } = loginDetails;
//       // console.log('JWT_SECRET: ', this.configService.get<string>('JWT_SECRET'))
//       const response = await this.ldapService.authenticate(email, password);

//       return response;
//     } catch (error) {
//       const account = await this.ldapService.findAccount(loginDetails.email);
//       if (account) {
//         const now = new Date();
//         const midnight = new Date(
//           now.getFullYear(),
//           now.getMonth(),
//           now.getDate() + 1
//         );
//         const secondsUntilMidnight = Math.floor(
//           (midnight.getTime() - now.getTime()) / 1000
//         );

//         const key = account.id.toString();
//         const existingData = await this.redisService.get(key);
//         console.log(existingData);
//         let jsonData;

//         if (existingData) {
//           jsonData = JSON.parse(existingData);
//           jsonData.numberOfAttempt += 1;

//           if (jsonData.numberOfAttempt >= 3) {
//             await this.ldapService.blockUser(account.id);
//             throw new HttpException(
//               "User account is blocked due to multiple failed login attempts.",
//               HttpStatus.FORBIDDEN
//             );
//           } else {
//             await this.redisService.setLoginAttempt(
//               key,
//               JSON.stringify(jsonData),
//               secondsUntilMidnight
//             );
//           }
//         } else {
//           jsonData = { numberOfAttempt: 1 };

//           await this.redisService.setLoginAttempt(
//             key,
//             JSON.stringify(jsonData),
//             secondsUntilMidnight
//           );
//         }
//       }

//       throw new HttpException(
//         `Failed to login: ${error.message}`,
//         HttpStatus.INTERNAL_SERVER_ERROR
//       );
//     }
//   }

//   @HttpCode(HttpStatus.OK)
//   @Post("verifyLoginOtp")
//   async verifyLoginOtp(
//     @Body() verifyLoginOtp: { email: string; password: string; otp: string }
//   ) {
//     try {
//       const { email, password, otp } = verifyLoginOtp;

//       const isValidOtp = this.otpService.validateOtp(email, otp);
//       if (!isValidOtp) {
//         throw new HttpException("Invalid OTP", HttpStatus.UNAUTHORIZED);
//       }

//       // Fetch the user details again for the JWT payload
//       const user = await this.ldapService.authenticateUser(email, password);

//       const payload = {
//         email: user.email,
//         firstname: user.firstname,
//         lastname: user.lastname,
//         group: user.group,
//       };

//       // console.log('jwtpayload:', payload);
//       const token = this.jwtService.sign(payload);

//       const encryptedToken = this.encryptToken(token);

//       return {
//         status: 200,
//         message: "Authentication successful",
//         encryptedToken,
//       };
//     } catch (error) {
//       throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
//     }
//   }
// }
