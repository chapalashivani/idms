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
exports.AuthGuard = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("../api/auth/auth.service");
let AuthGuard = class AuthGuard {
    constructor(authService) {
        this.authService = authService;
    }
    async canActivate(context) {
        try {
            const request = context.switchToHttp().getRequest();
            let user = await this.checkUser(request);
            if (user) {
                context.switchToHttp().getRequest().user = user;
                return true;
            }
            else {
                throw new common_1.UnauthorizedException();
            }
        }
        catch (err) {
            if (err?.message == 'Token Expired') {
                throw new common_1.HttpException({ status: "failed", message: err?.message }, common_1.HttpStatus.UNAUTHORIZED);
            }
            else {
                throw new common_1.HttpException({ status: "failed", message: err?.message }, common_1.HttpStatus.FORBIDDEN);
            }
        }
    }
    async checkUser(request) {
        let token = request.headers.authorization;
        if (!token) {
            return false;
        }
        else if (!token.includes("Bearer ")) {
            return false;
        }
        else {
            const split_token = token.replace("Bearer ", "");
            let verifyToken = await this.authService.verifyToken(split_token);
            if (verifyToken) {
                return verifyToken;
            }
            return false;
        }
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthGuard);
//# sourceMappingURL=auth.guard.js.map