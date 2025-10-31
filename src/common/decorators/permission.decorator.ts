// src/decorators/require-permission.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { REQUIRE_PERMISSION } from '../guards/permission.guard';

export const RequirePermission = (action: string) =>
  SetMetadata(REQUIRE_PERMISSION, action);