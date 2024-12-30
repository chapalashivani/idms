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
exports.AccountService = void 0;
const common_1 = require("@nestjs/common");
const account_entity_1 = require("../../common/entities/account.entity");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const class_transformer_1 = require("class-transformer");
const accountResponse_type_1 = require("./types/accountResponse.type");
const department_entity_1 = require("../../common/entities/department.entity");
const filter_mapper_1 = require("../../utility/filter.mapper");
const mail_service_1 = require("../mail/mail.service");
const account_db_service_1 = require("../../common/db-services/account.db-service");
const role_db_service_1 = require("../../common/db-services/role.db-service");
const department_db_service_1 = require("../../common/db-services/department.db-service");
const pagination_mapper_1 = require("../../utility/search/pagination.mapper");
const order_mapper_1 = require("../../utility/search/order.mapper");
const pagination_response_1 = require("../../utility/search/pagination.response");
let AccountService = class AccountService {
    constructor(accountDbService, roleDbService, departmentDbService, i18n, mailService) {
        this.accountDbService = accountDbService;
        this.roleDbService = roleDbService;
        this.departmentDbService = departmentDbService;
        this.i18n = i18n;
        this.mailService = mailService;
    }
    async editAccount(req, res, accountId, editAccountDTO) {
        try {
            const account = await this.accountDbService.findOne({
                where: { id: accountId },
                relations: ["role", "departments"],
            });
            if (!account) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Account" });
            }
            let accountBind = await new account_entity_1.Account().bind({
                ...editAccountDTO,
                id: accountId,
                departments: editAccountDTO?.departments.map((d) => {
                    return new department_entity_1.Department().bind({ id: d });
                }),
            });
            const updatedAccount = await this.accountDbService.save(accountBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "update", source: "Account" }, "en", {
                id: updatedAccount?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async getAccount(req, res, accountId) {
        try {
            const account = await this.accountDbService.findOne({
                where: { id: accountId },
                relations: ["role", "departments"],
            });
            if (!account) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Account" });
            }
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: "Account" }, "en", (0, class_transformer_1.plainToInstance)(accountResponse_type_1.AccountResponseDto, account)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async listAccounts(req, res, param, body) {
        try {
            const pagination = (0, pagination_mapper_1.PaginationMapper)(param);
            const order = (0, order_mapper_1.OrderMapper)(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "account_name";
            const filters = (0, filter_mapper_1.FilterMapper)(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter = {
                where: filters,
                skip,
                take,
                order,
                relations: ["role", "departments"],
            };
            const [data, total] = await this.accountDbService.findAndCount(searchFilter);
            const transformedData = (0, class_transformer_1.plainToInstance)(accountResponse_type_1.AccountResponseDto, data, {
                excludeExtraneousValues: true,
            });
            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: "Account" }, "en", (0, pagination_response_1.PaginationResponse)(send_data)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async getUserByUsername(name) {
        return await this.accountDbService.findOne({
            where: { account_name: name },
        });
    }
    async generateUniqueUsername(fullName) {
        const nameParts = fullName.trim().split(" ");
        const initials = nameParts
            .map((part) => part.charAt(0).toUpperCase())
            .join("");
        const firstName = nameParts[0];
        let baseUsername = `${initials}${firstName}`;
        let uniqueUsername = baseUsername;
        let counter = 1;
        while (await this.usernameExists(uniqueUsername)) {
            uniqueUsername = `${baseUsername}${counter}`;
            counter++;
        }
        return uniqueUsername;
    }
    async usernameExists(username) {
        const account = await this.accountDbService.findOne({
            where: { account_name: username },
        });
        return !!account;
    }
    async findAccountByEmail(email) {
        return await this.accountDbService.findOne({ where: { email: email } });
    }
};
exports.AccountService = AccountService;
exports.AccountService = AccountService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [account_db_service_1.AccountDbService,
        role_db_service_1.RoleDbService,
        department_db_service_1.DepartmentDbService,
        i18nIdms_service_1.I18nIdmsService,
        mail_service_1.MailService])
], AccountService);
//# sourceMappingURL=account.service.js.map