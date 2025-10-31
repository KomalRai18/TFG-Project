// src/guards/permissions.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionService } from '../../permission/permission.service';

export const REQUIRE_PERMISSION = 'require_permission';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private permService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.get<string>(
      REQUIRE_PERMISSION,
      context.getHandler(),
    );

    // No @RequirePermission → allow
    if (!required) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // User or role not populated
    if (!user?.role?.permissions) {
      throw new ForbiddenException('Insufficient permissions');
    }

    // Ensure permissions are populated (objects with `action` field)
    const hasPermission = user.role.permissions.some(
      (perm: any) => perm.action === required,
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        `Permission "${required}" is required for this action`,
      );
    }

    return true;
  }
}