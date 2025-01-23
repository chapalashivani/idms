import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Request,Response } from 'express';
import * as ldap from "ldapjs";
import { promisify } from "util";
import { Account } from "src/common/entities/account.entity";
import { In, Repository } from "typeorm";
import { MailService } from "../mail/mail.service";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { JwtService } from "@nestjs/jwt";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { VerifyOtpDto } from "./dto/auth.dto";
import { ConfigService } from "@nestjs/config";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { ROLES } from "src/utility/constants.utils";
import { Role } from "src/common/entities/role.entity";
import { randomBytes } from "crypto";
import { toHexString } from "pdf-lib";
import { AuditType } from "src/common/entities/audit.entity";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { GroupDbService } from "src/common/db-services/group.db-service";
@Injectable()
export class AuthService {
  constructor(
    private readonly accountDbService: AccountDbService,
    private readonly roleDbService: RoleDbService,
    private mailService: MailService,
    private readonly i18n: I18nIdmsService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private eventEmitter: EventEmitter2,
    private readonly groupDbService: GroupDbService
  ) {}

  async sendOtp(
    userName: string,
    password: string,
    client: string
  ): Promise<any> {

    if (
      !client ||
      !["ATIC", "ATRMS", "BM2", "agiratech", "agira"].includes(client)
    ) {
      throw new CustomError({code: 11003});
    }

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
            throw new CustomError({ code: 11002, source: "user"});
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
            if(!userData?.is_active) {
              throw new HttpException('Your Account has been inactive. Please contact adminstrator', HttpStatus.NOT_FOUND);
            }
            const generateOtp = await this.generateOtp();
            // const findRole = await this.roleDbService.findOne({where:{role_name:ROLES?.ADMIN}})
            // if(!findRole) {
            //   reject(new CustomError({ code: 11002, source: "Role" }));
            // }
            let payload;
            if (!userData) {
              payload = new Account().bind({
                account_name: sAMAccountName,
                email: mail,
                client: client,
                is_active: false,
                user_name: userName,
                otp:generateOtp?.otp,
                otp_expired_at:generateOtp?.expiresAt,
                // role:new Role().bind({
                //   id:findRole?.id
                // })
              });
            } else {
              payload = new Account().bind({
                id:userData?.id,
                otp:generateOtp?.otp,
                otp_expired_at:generateOtp?.expiresAt
              });
            }
            let accountCreated = await this.accountDbService.save(payload);
            const env = this.configService.get<any>("node_env");
            if(env != 'dev') {
              this.mailService.sendOtp(userData ? userData : accountCreated, generateOtp?.otp);
            }
            resolve(userData ? userData : accountCreated);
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
      throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
    } finally {
      ldapClient.unbind((err) => {
        if (err) {
          console.error("Error while unbinding LDAP client:", err.message);
        }
      });
    }
  }

  async verifyOtp(req,res,verifyOtpDto: VerifyOtpDto): Promise<any> {
    try {
      const { email, otp } = verifyOtpDto;
      const account = await this.accountDbService.findOne({
        where: { email: email },
        relations: ["role"],
      });

      if(account?.otp != otp) {
        throw new CustomError({code:11005})
      }

      if (account?.otp_expired_at < new Date()) {
        throw new CustomError({code:11006})
      }
      const payload = {
        name: account.account_name,
        email: account.email,
        id: account.id,
        // role: account.role.role_name,
      };
      const token = await this.generateToken(payload);
      const action = `${account.account_name} is signed in`
      this.eventEmitter.emit('event.data.audit', {
        action: action,
        created_by: account.id,
        audit_type: AuditType.LOGIN
      });
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({actions:"LoggedIn"}, "en",token)
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  generateOtp(){
    const env = this.configService.get<any>("node_env");
    // const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-character OTP
    const otp = env == 'dev' ? "123456" : randomBytes(3).toString('hex');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes
    return { otp,expiresAt};
  }

  async generateToken(payload: object) {
    try {
      const jwt = this.configService.get("jwt");
      return {
        access_token: await this.jwtService.signAsync(payload, {
          secret: jwt?.secret,
          expiresIn:jwt?.expiresin,
        }),
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async verifyToken(token) {
    try {
      const jwt = this.configService.get("jwt");
      const secret = jwt?.secret;
      const valid = await this.jwtService.verifyAsync(token, {
        secret: secret,
      });
      if(valid) {
        return await this.checkUserStatus(valid);
      } else {
        throw new CustomError({code:11007})
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async checkUserStatus(valid) {
    try {

      const account = await this.accountDbService.findOne({
        where: { email: valid.email },
        relations: ["role"],
      });
      if (!account.is_active) {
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

  async reSendOtp(username: string, req, res): Promise<any> {
    try {
      const userData: Account = await this.accountDbService.findOne({ where: { user_name: username } });
      if (userData) {
        const generatedOTP = await this.generateOtp();
        const env = this.configService.get<any>("node_env");
        if (env != 'dev') {
          this.mailService.sendOtp(userData ? userData : userData, generatedOTP.otp);
        }
        const payload = new Account().bind({
          ...userData,
          otp:generatedOTP.otp,
          otp_expired_at: generatedOTP.expiresAt,
        });
        await this.accountDbService.save(payload);
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess({ actions: "reSendOtpSend" }, "en", payload)
          );
      } else {
        throw new CustomError({ code: 110014, source: "User" });
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async getProfile(req,res) {
    try {
      const account = await this.accountDbService.findOne({
        where: { email: req?.user?.email},
      });
      const groups_list = await this.groupDbService.find({
        where: {
          users: { id: account?.id },
        },
        relations: ["roles","roles.permissions"]
      });
      const roles_list = [];
      if (!account.is_active) {
       throw new CustomError({code:11008})
      }
      const final_data = {...account,roles_list,groups_list}
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({actions:"LoggedIn"}, "en",final_data)
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
