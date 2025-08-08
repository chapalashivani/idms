import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Request,Response } from 'express';
import * as ldap from "ldapjs";
import { promisify } from "util";
import { Account } from "src/common/entities/account.entity";
import { In, IsNull, Not, Repository } from "typeorm";
import { MailService } from "../mail/mail.service";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { JwtService } from "@nestjs/jwt";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { VerifyOtpDto } from "./dto/auth.dto";
import { ConfigService } from "@nestjs/config";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { ROLES, SOCKET_MESSAGE } from "src/utility/constants.utils";
import { Role } from "src/common/entities/role.entity";
import { randomBytes } from "crypto";
import { toHexString } from "pdf-lib";
import { AuditType } from "src/common/entities/audit.entity";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { GroupDbService } from "src/common/db-services/group.db-service";
import { ClientDbService } from "src/common/db-services/client.db-service";
import { exec } from "child_process";
import { plainToInstance } from "class-transformer";
import { sendOtpResponse } from "./types/authResponse.type";
import { v4 as uuidv4 } from 'uuid';
import { SocketGateway } from "../socket/socket.gateway";
import { SocketService } from "../socket/socket.service";
import { Groups } from "src/common/entities/group.entity";
import { NotificationsDbService } from "src/common/db-services/notifications.db-service";
const execPromise = promisify(exec);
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
    private readonly groupDbService: GroupDbService,
    private readonly clientDbService: ClientDbService,
    private readonly notificationsDbService: NotificationsDbService
  ) {}

  async sendOtp(
    req,
    res,
    userName: string,
    password: string,
    client: string
  ): Promise<any> {
    try {
      // console.log("Body",userName,password,client)
    const findClient = await this.clientDbService.findOne({
      where: { client_name: client, is_active: true, is_deleted: false },
    });
    if (!findClient) {
      throw new Error("Invalid client");
    }

    const { user, mail } = await this.ldapAuth(
      userName,
      password,
      findClient?.client_name
    );
    // console.log("After Ldap",user)
    // console.log("After Ldap",user)
    const userData: Account =
      await this.accountDbService.findOne({
        where: { email: mail },
      });
      // console.log("After Ldap",userData)
      const generateOtp = await this.generateOtp(userData);
      if (!userData) {
        let payload = new Account().bind({
          account_name: user,
          email: mail,
          client: client,
          // is_active: false,
          user_name: userName,
          otp: generateOtp?.otp,
          otp_expired_at: generateOtp?.expiresAt,
          is_first_login:true
        });
        // console.log("if not exist payload",payload)
        const createdUserData = await this.accountDbService.save(payload);

        let findUniversalGroup = await this.groupDbService.findOne({where:{is_universal:true},relations:['users']})
        if(findUniversalGroup) {
          const usersList = [...(findUniversalGroup?.users.length ? findUniversalGroup?.users.map(i=>i.id): []),createdUserData?.id]
          let groupBind = await new Groups().bind({
            id: findUniversalGroup?.id,
            users: usersList.map((d) => new Account().bind({ id: d }))
          });
          await this.groupDbService.save(groupBind);
        }
        
        return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "otpSend"}, "en",plainToInstance(sendOtpResponse,createdUserData))
        );
        // throw new CustomError({ code: 110041, source: "Account" })
      }
      if (!userData?.is_active) {
        throw new CustomError({ code: 110041, source: "Account" })
      }
      let existingAccount = new Account().bind({
        id: userData?.id,
        account_name: user,
        user_name: userName,
        otp: generateOtp?.otp,
        otp_expired_at: generateOtp?.expiresAt
      });
      let accountCreated = await this.accountDbService.save(existingAccount);
      
      const env = this.configService.get<any>("node_env");
      if (env != 'dev') {
        if(process.env.USER_MAIL_ID == userData?.email) {
          userData['email'] = process.env.UAT_MAIL_ID;
        }
        // console.log('before mail send',userData, generateOtp?.otp,generateOtp?.expireMin)
        this.mailService.sendOtp(userData, generateOtp?.otp,generateOtp?.expireMin);
      }

      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({ actions: "otpSend"}, "en",plainToInstance(sendOtpResponse,userData))
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async ldapAuth(
    userName: string,
    password: string,
    client: string
  ): Promise<any> {
    try {
      const ldap = await this.configService.get("ldap");
      let ldap_Server = ldap.ldap_Server;
      let ldap_pwd = ldap.ldap_password;
      let ldapAdmin = ldap.ldapAdmin;
      let ldapBase = ldap.ldapBase;
      // console.log("LDAP Credentials ldap_Server",ldap_Server)
      // console.log("LDAP Credentials ldap_pwd",ldap_pwd)
      // console.log("LDAP Credentials ldapAdmin",ldapAdmin)
      // console.log("LDAP Credentials ldapBase",ldapBase)
      const { stdout } = await execPromise(
        `/usr/bin/ldapsearch -x -H ldap://${ldap_Server} -D "${ldapAdmin}" -w "${ldap_pwd}" -b "${ldapBase}" -s sub "(sAMAccountName=${userName})" -LLL`
      );
      // console.log("stdout==========", stdout);
      let match = stdout.match(/^dn:\s*(.+(?:\n\s+.+)*)/m);
      // console.log("match++++++++++", match);
      let user_name = stdout.match(/cn:\s*(.+(?:\n\s+.+)*)/m);
      // console.log("user_name____++++_____", user_name);
      let mail = stdout.match(/^mail:\s*(.+(?:\n\s+.+)*)/m);
      // console.log("mail____+++++____------", mail);
      if (!mail) {
        console.log("mail not found");
      }
      if (!match) {
        throw new CustomError({ code: 11008, source: "Account" });
      }
  
      let userDN = match[1].replace(/\n\s+/g, "").trim();
      // console.log("userDN",userDN);
      let userMail = mail[1].replace(/\n\s+/g, "").trim();
      // console.log("userMail",userMail);
      let name = user_name[1].replace(/\n\s+/g, "").trim();
      // console.log("name",name);
      if (userDN.includes("#")) {
        userDN = userDN.substring(0, userDN.indexOf("#")).trim();
        // console.log("if include # userDN",userDN);
      }
      // console.log("dn", userDN);
  
      await execPromise(
        `/usr/bin/ldapwhoami -x -D "${userDN}" -w "${password}" -H ldap://${ldap_Server}`
      );
      // console.log("return to API",name,'+++++',userMail);
      return { user: name, mail: userMail };
    } catch (error) {
      console.error("LDAP authentication error:", error);
      throw new HttpException(
        "Invalid credentials",
        HttpStatus.BAD_REQUEST
      );
    }
  }

  async verifyOtp(req,res,verifyOtpDto: VerifyOtpDto, browser_id: string): Promise<any> {
    
      const { email, otp, time_zone } = verifyOtpDto;
      const account = await this.accountDbService.findOne({
        where: { email: email }
      });

      if(account?.otp != otp) {
        throw new CustomError({code:11005})
      }

      if (account?.otp_expired_at < new Date()) {
        throw new CustomError({code:11006})
      }

      account.browser_id = browser_id;
      account.time_zone = time_zone;
      
      const payload = {
        name: account.account_name,
        email: account.email,
        id: account.id,
        // role: account.role.role_name,
      };
      // const accountBind = await new Account().bind({
      //   id: account.id,
      //   time_zone: time_zone,
      //   browser_id: account.browser_id
      // })
      // await this.accountDbService.save(accountBind);

      await this.accountDbService.save(account);
      
      const token = await this.generateToken(payload);
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "user_signed_in",
          user_name:account.account_name
        }, "en"
      )
  
      // const action = `<b>${account.account_name}</b> is signed in`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: account.id,
        audit_type: AuditType.LOGIN,
        color_code:audit_message["color_code"]
      });

      // const socketId = 
      // await this.socketGateway.sessionConnect("j",account?.id)
      const data = {
        access_token: token.access_token,
        browser_id: account.browser_id
      }
      // return res
      // .status(200)
      // .send(
      //   this.i18n.handleSuccess({actions:"LoggedIn"}, "en",data)
      // );
      return {
        data: {
          access_token: token.access_token,
          browser_id: account.browser_id,
        },
        account,
      };
    
  }

  generateOtp(userData){
    const env = this.configService.get<any>("node_env");
    const min = this.configService.get<any>("OTP_expire_minutes");
    const mailIds = this.configService.get<any>("MAIL_IDS")?.split(',') || [];
    // const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-character OTP
    // const otp = "123456"
    let otp;
    // console.log(mailIds)
    // console.log(userData?.email)

    if(env == 'dev') {
      otp ="123456"
    } else {
      if(userData && userData?.email) {
        if(mailIds.includes(userData?.email)) {
          otp = "123456"
        } else {
          otp = Math.floor(100000 + Math.random() * 900000).toString();
        }
      } else {
        otp = "123456"
      }
    }
    
    // console.log('otp',otp);
    const expireMin = parseInt(min || '2', 10);
    const expiresAt = new Date(Date.now() + expireMin * 60 * 1000);
    return { otp,expiresAt,expireMin};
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
      } 
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async checkUserStatus(valid) {
    try {

      const account = await this.accountDbService.findOne({
        where: { email: valid.email },
      });
      if(!account) {
        throw new Error('Account not found')
      }
      if (!account.is_active) {
        throw new Error('User account is not activated. Please check with Admin')
      }
      return account;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async reSendOtp(email: string, req, res): Promise<any> {
    try {
      const userData: Account = await this.accountDbService.findOne({ where: { email: email } });
      if (userData) {
        if (userData?.otp_expired_at > new Date()) {
          throw new CustomError({code:110043})
        }
        const generatedOTP = await this.generateOtp(userData);
        const env = this.configService.get<any>("node_env");
        if (env != 'dev') {
          this.mailService.sendOtp(userData ? userData : userData, generatedOTP.otp,generatedOTP.expireMin);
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
            this.i18n.handleSuccess({ actions: "reSendOtpSend" }, "en")
          );
      } else {
        throw new CustomError({ code: 110014, source: "User" });
      }
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async getProfile(req,res) {
    try {
      let account = await this.accountDbService.findOne({
        where: { 
          email: req?.user?.email,
          groups:{
            roles:{
              permissions:{
                permission_group:Not(IsNull())
              }
            }
          }
        },
        relations:['groups',"groups.roles","groups.roles.permissions",'steps']
      });
     
      if(account) {
        if (!account.is_active) {
         throw new CustomError({code:11008})
        }
        
      } else {
        account = await this.accountDbService.findOne({
          where: { 
            email: req?.user?.email
          },
          relations:['groups',"groups.roles","groups.roles.permissions",'steps']
        });
        if (!account.is_active) {
          throw new CustomError({code:11008})
        }
      }
      const unreadCount = await this.notificationsDbService.count({
        where: {
          user: { id: account.id },
          is_read: false,
          is_deleted: false,
        },
      });
      const final_data = {...account,groups_list:account?.groups,unread_notification_count: unreadCount}
      // const groups_list = await this.groupDbService.find({
      //   where: {
      //     users: { id: account?.id },
      //     roles:{
      //       permissions:{
      //         permission_group:Not(IsNull())
      //       }
      //     },
      //   },
      //   relations: ["roles","roles.permissions"]
      // });
      
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({actions:"LoggedIn"}, "en",final_data)
      );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async logout(res,req) {
    try {
      // console.log(req?.user)
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "user_logged_out",
          user:req?.user.user_name
        }, "en"
      )
  
      // const action= `<b>${req?.user.user_name}</b> logout`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: req?.id,
        audit_type: AuditType.LOGOUT,
        color_code:audit_message["color_code"]
      });
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({actions:"logout"}, "en", req?.user?.id)
      );
    } catch(e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
