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
exports.MailService = void 0;
const mailer_1 = require("@nestjs-modules/mailer");
const common_1 = require("@nestjs/common");
const fs = require("fs");
const path = require("path");
const handlebars_1 = require("handlebars");
const event_emitter_1 = require("@nestjs/event-emitter");
let MailService = class MailService {
    constructor(mailerService, eventEmitter) {
        this.mailerService = mailerService;
        this.eventEmitter = eventEmitter;
    }
    async generatePassword(user, randomPassword) {
        try {
            const templatePath = path.join(__dirname, "../../", "templates", "password-reset.hbs");
            const source = fs.readFileSync(templatePath, "utf8");
            const template = handlebars_1.default.compile(source);
            const html = template({ name: user.account_name, password: randomPassword });
            const info = await this.mailerService.sendMail({
                to: user.email,
                subject: "IDMS: Login Password",
                html: html,
            });
            const action = `Password have send in a mail to ${user.name}`;
            this.eventEmitter.emit('event.data.mailAudit', {
                action: action,
                account: user
            });
            return info;
        }
        catch (error) {
            const action = `Error sending password email: ${error}`;
            this.eventEmitter.emit('event.data.mailAudit', {
                action: action,
                account: user
            });
            throw error;
        }
    }
    async sendOtp(user, otp) {
        try {
            const templatePath = path.join(__dirname, "../../", "templates", "otp.template.hbs");
            const source = fs.readFileSync(templatePath, "utf8");
            const template = handlebars_1.default.compile(source);
            const html = template({ otp });
            const info = await this.mailerService.sendMail({
                to: user.email,
                subject: `Your OTP Password`,
                html: html,
            });
            return info;
        }
        catch (error) {
            const action = `Error sending otp email: ${error}`;
            this.eventEmitter.emit('event.data.mailAudit', {
                action: action,
                account: user
            });
            throw error;
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mailer_1.MailerService,
        event_emitter_1.EventEmitter2])
], MailService);
//# sourceMappingURL=mail.service.js.map