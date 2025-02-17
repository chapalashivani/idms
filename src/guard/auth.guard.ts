import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Request } from "express";
import { AuthService } from "src/api/auth/auth.service";
import { AuditType } from "src/common/entities/audit.entity";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private eventEmitter: EventEmitter2
  ) {}

  async canActivate(context: ExecutionContext): Promise<any> {
    try {
      const request = context.switchToHttp().getRequest();
      let user = await this.checkUser(request);
      if (user) {
        context.switchToHttp().getRequest().user = user;
        return true;
      } else {
        throw new UnauthorizedException();
      }
    } catch (err) {
      this.eventEmitter.emit("event.data.audit", {
        action: 'Unauthorized user',
        audit_type: AuditType.LOGIN,
      });
      if(err?.message == 'Token Expired') {
        throw new HttpException({ status:"failed", message: err?.message }, HttpStatus.UNAUTHORIZED)
      } else {
        throw new HttpException({ status:"failed", message: err?.message }, HttpStatus.FORBIDDEN)
      }
    }
  }

  private async checkUser(request: Request) {
    let token = request.headers.authorization;
    if (!token) {
      return false;
    } else if (!token.includes("Bearer ")) {
      return false;
    } else {
      const split_token = token.replace("Bearer ", "");
      let verifyToken = await this.authService.verifyToken(split_token)
      if(verifyToken){
        return verifyToken
      }
      return false;
    }
  }
}
