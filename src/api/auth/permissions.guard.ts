import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PERMISSIONS_KEY } from "./permissions.decorator";
import { InjectRepository } from "@nestjs/typeorm";
import { AccountEntity } from "../account/entity/account.entity";
import { Repository } from "typeorm";

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.get<string[]>(
      PERMISSIONS_KEY,
      context.getHandler()
    );
    if (!requiredPermissions) {
      return true; // No permissions required, allow access
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user; // Assuming `user` is attached to the request after authentication

    // Collect user's permissions based on the user's role
    const account = await this.accountRepository.findOne({
      where: { email: user.email },
      relations: ["role", "role.permissions"],
    });
    const userPermissions =
      account?.role?.permissions?.map((perm) => perm.permissionName) || [];

    // Check if user has all required permissions
    const hasPermission = requiredPermissions.every((perm) =>
      userPermissions.includes(perm)
    );


    if (!hasPermission) {
      throw new ForbiddenException(
        "You don't have permission to access this resource."
      );
    }

    return true;
  }
}
