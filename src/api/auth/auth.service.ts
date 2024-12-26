import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import * as ldap from "ldapjs";
import { promisify } from "util";
import { Account } from "src/common/entities/account.entity";
import { Repository } from "typeorm";
import { AccountService } from "../account/account.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";
import { plainToInstance } from "class-transformer";
import { AccountResponseDto } from "../account/types/accountResponse.type";
import { VerifyOtpDto } from "../account/dto/account.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { JwtService } from "@nestjs/jwt";
import { AccountDbService } from "src/common/db-services/account.db-service";

@Injectable()
export class AuthService {
  constructor(
    private readonly accountDbService: AccountDbService,
    private otpService: OtpService,
    private mailService: MailService,
    private readonly i18n: I18nIdmsService,
    private readonly jwtService: JwtService
  ) {}

  async sendOtp(
    userName: string,
    password: string,
    client: string
  ): Promise<any> {
    const ldapClient = ldap.createClient({
      url: process.env.LDAP_URL,
    });
    try {
      const userDns = {
        agiratech: `CN=${userName},OU=${client},DC=docmatic,DC=atic`,
        ATIC: `CN=${userName},OU=${client},DC=ATIC-HQ,DC=LOCAL`,
        ATRMS: `CN=${userName},OU=${client},DC=ATIC-HQ,DC=LOCAL`,
        BM2: `CN=${userName},OU=${client},DC=ATIC-HQ,DC=LOCAL`,
        agira: `CN=${userName},OU=${client},DC=admin,DC=atic,DC=docmatic`,
      };
      const userDN = userDns[client];

      const bindAsync = promisify(ldapClient.bind.bind(ldapClient));
      const searchAsync = promisify(ldapClient.search.bind(ldapClient));

      await bindAsync(userDN, password);

      const opts = {
        filter: `(&(objectClass=user)(sAMAccountName=${userName}))`,
        scope: "sub",
        attributes: ["sAMAccountName", "mail", "displayName"], // Specify the attributes you want to retrieve from LDAP
      };

      const searchRes = await searchAsync(userDN, opts);
      const ldapUserData = [];

      searchRes.on("searchEntry", (entry) => {
        ldapUserData.push(entry.pojo);
      });

      return await new Promise((resolve, reject) => {
        searchRes.on("searchEntry", (entry) => {
          ldapUserData.push(entry.pojo);
        });

        searchRes.on("end", async () => {
          if (ldapUserData.length === 0) {
            reject(new NotFoundException("user not found in LDAP"));
            return;
          }

          const userDetails: any = {};
          ldapUserData?.[0]?.attributes?.forEach((doc) => {
            userDetails[doc?.type] = doc?.values?.[0];
          });

          const { sAMAccountName, mail } = userDetails;

          try {
            const userData: Account =
              await this.accountDbService.findOne({
                where: { user_name: sAMAccountName },
              });

            if (!userData) {
              const payload = new Account().bind({
                account_name: sAMAccountName,
                email: mail,
                client: client,
                status: "inactive",
                user_name: userName,
              });
              await this.accountDbService.create(payload);
              // reject(
              //   new NotFoundException(
              //     "User is not activated. Please check with Admin"
              //   )
              // );
              return;
            }

            // if (userData.status === "inactive") {
            //   reject(
            //     new NotFoundException(
            //       "User is not activated. Please check with Admin"
            //     )
            //   );
            //   return;
            // }

            const otp = this.otpService.generateOtp(mail);
            await this.mailService.sendOtp(userData, otp);

            resolve(plainToInstance(AccountResponseDto, userData));
          } catch (error) {
            reject(new HttpException(error.message, HttpStatus.BAD_REQUEST));
          }
        });

        searchRes.on("error", (err) => {
          reject(
            new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR)
          );
        });
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    } finally {
      ldapClient.unbind((err) => {
        if (err) {
          console.error("Error while unbinding LDAP client:", err.message);
        }
      });
    }
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<any> {
    try {
      const { email, otp } = verifyOtpDto;
      const isValidOtp = await this.otpService.validateOtp(email, otp);
      const account = await this.accountDbService.findOne({
        where: { email: email },
        relations: ["role"],
      });
      const payload = {
        name: account.account_name,
        email: account.email,
        id: account.id,
        role: account.role.role_name,
      };
      if (isValidOtp) {
        const token = await this.generateToken(payload);

        return {
          message: this.i18n.getMessage("res.otpVerified", "en"),
          data: plainToInstance(AccountResponseDto, account),
          token: token,
          statusCode: HttpStatus.OK,
        };
      } else {
        throw new HttpException(
          this.i18n.getMessage("res.otpFalied", "en"),
          HttpStatus.UNAUTHORIZED
        );
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async generateToken(payload: object) {
    try {
      return {
        access_token: await this.jwtService.signAsync(payload, {
          secret: process.env.JWT_SECRET,
          expiresIn: process.env.JWT_EXPIRES_IN,
        }),
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async verifyToken(token) {
    const secret = process.env.JWT_SECRET;
    const valid = await this.jwtService.verifyAsync(token, {
      secret: secret,
    });
    await this.checkUserStatus(valid);
    return valid;
  }

  async checkUserStatus(valid) {
    try {
      const account = await this.accountDbService.findOne({
        where: { email: valid.email },
        relations: ["role", "role.permissions"],
      });
      if (account.status === "inactive") {
        throw new HttpException(
          this.i18n.getMessage("res.unauthorizedUser", "en"),
          HttpStatus.UNAUTHORIZED
        );
      }
      return account;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
