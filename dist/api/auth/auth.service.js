"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const ldap = require("ldapjs");
const util_1 = require("util");
const account_entity_1 = require("../../common/entities/account.entity");
const mail_service_1 = require("../mail/mail.service");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const jwt_1 = require("@nestjs/jwt");
const account_db_service_1 = require("../../common/db-services/account.db-service");
const config_1 = require("@nestjs/config");
const role_db_service_1 = require("../../common/db-services/role.db-service");
const constants_utils_1 = require("../../utility/constants.utils");
const role_entity_1 = require("../../common/entities/role.entity");
const crypto_1 = require("crypto");
let AuthService = class AuthService {
    constructor(accountDbService, roleDbService, mailService, i18n, jwtService, configService) {
        this.accountDbService = accountDbService;
        this.roleDbService = roleDbService;
        this.mailService = mailService;
        this.i18n = i18n;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async sendOtp(userName, password, client) {
        if (!client ||
            !["ATIC", "ATRMS", "BM2", "agiratech", "agira"].includes(client)) {
            throw new i18nIdms_service_1.CustomError({ code: 11003 });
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
            const bindAsync = (0, util_1.promisify)(ldapClient.bind.bind(ldapClient));
            const searchAsync = (0, util_1.promisify)(ldapClient.search.bind(ldapClient));
            await bindAsync(userDN, password);
            const opts = {
                filter: `(&(objectClass=user)(sAMAccountName=${userName}))`,
                scope: "sub",
                attributes: ["sAMAccountName", "mail", "displayName"],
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
                        throw new i18nIdms_service_1.CustomError({ code: 11002, source: "user" });
                    }
                    const userDetails = {};
                    ldapUserData?.[0]?.attributes?.forEach((doc) => {
                        userDetails[doc?.type] = doc?.values?.[0];
                    });
                    const { sAMAccountName, mail } = userDetails;
                    try {
                        const userData = await this.accountDbService.findOne({
                            where: { user_name: sAMAccountName },
                        });
                        const generateOtp = await this.generateOtp();
                        const findRole = await this.roleDbService.findOne({ where: { role_name: constants_utils_1.ROLES?.ADMIN } });
                        let payload;
                        if (!userData) {
                            payload = new account_entity_1.Account().bind({
                                account_name: sAMAccountName,
                                email: mail,
                                client: client,
                                is_active: false,
                                user_name: userName,
                                otp: generateOtp?.otp,
                                otp_expired_at: generateOtp?.expiresAt,
                                role: new role_entity_1.Role().bind({
                                    id: findRole?.id
                                })
                            });
                        }
                        else {
                            payload = new account_entity_1.Account().bind({
                                id: userData?.id,
                                otp: generateOtp?.otp,
                                otp_expired_at: generateOtp?.expiresAt
                            });
                        }
                        await this.accountDbService.save(payload);
                        await this.mailService.sendOtp(userData, generateOtp?.otp);
                        resolve(userData);
                    }
                    catch (error) {
                        reject(new common_1.HttpException(error.message, common_1.HttpStatus.BAD_REQUEST));
                    }
                });
                searchRes.on("error", (err) => {
                    reject(new common_1.HttpException(err.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR));
                });
            });
        }
        catch (error) {
            throw new common_1.HttpException(error.message, common_1.HttpStatus.BAD_REQUEST);
        }
        finally {
            ldapClient.unbind((err) => {
                if (err) {
                    console.error("Error while unbinding LDAP client:", err.message);
                }
            });
        }
    }
    async verifyOtp(req, res, verifyOtpDto) {
        try {
            const { email, otp } = verifyOtpDto;
            const account = await this.accountDbService.findOne({
                where: { email: email },
                relations: ["role"],
            });
            if (account?.otp != otp) {
                throw new i18nIdms_service_1.CustomError({ code: 11005 });
            }
            if (account?.otp_expired_at < new Date()) {
                throw new i18nIdms_service_1.CustomError({ code: 11006 });
            }
            const payload = {
                name: account.account_name,
                email: account.email,
                id: account.id,
                role: account.role.role_name,
            };
            const token = await this.generateToken(payload);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "LoggedIn" }, "en", token));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    generateOtp() {
        const env = this.configService.get("node_env");
        const otp = env == 'dev' ? "123456" : (0, crypto_1.randomBytes)(3).toString('hex');
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        return { otp, expiresAt };
    }
    async generateToken(payload) {
        try {
            const jwt = this.configService.get("jwt");
            return {
                access_token: await this.jwtService.signAsync(payload, {
                    secret: jwt?.secret,
                    expiresIn: jwt?.expiresin,
                }),
            };
        }
        catch (error) {
            throw new common_1.HttpException(error.message, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async verifyToken(token) {
        try {
            const jwt = this.configService.get("jwt");
            const secret = jwt?.secret;
            const valid = await this.jwtService.verifyAsync(token, {
                secret: secret,
            });
            if (valid) {
                return await this.checkUserStatus(valid);
            }
            else {
                throw new i18nIdms_service_1.CustomError({ code: 11007 });
            }
        }
        catch (error) {
            throw new common_1.HttpException(error.message, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async checkUserStatus(valid) {
        try {
            const account = await this.accountDbService.findOne({
                where: { email: valid.email },
                relations: ["role", "role.permissions"],
            });
            if (!account.is_active) {
                throw new common_1.HttpException(this.i18n.getMessage("res.unauthorizedUser", "en"), common_1.HttpStatus.UNAUTHORIZED);
            }
            return account;
        }
        catch (error) {
            throw new common_1.HttpException(error.message, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async getProfile(req, res) {
        try {
            const account = await this.accountDbService.findOne({
                where: { email: req?.user?.email },
                relations: ["role"],
            });
            if (!account.is_active) {
                throw new i18nIdms_service_1.CustomError({ code: 11008 });
            }
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "LoggedIn" }, "en", account));
        }
        catch (error) {
            throw new common_1.HttpException(error.message, common_1.HttpStatus.BAD_REQUEST);
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [account_db_service_1.AccountDbService,
        role_db_service_1.RoleDbService,
        mail_service_1.MailService,
        i18nIdms_service_1.I18nIdmsService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map