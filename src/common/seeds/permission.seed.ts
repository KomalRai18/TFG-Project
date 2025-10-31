// src/seeds/permission.seed.ts
import { Injectable } from '@nestjs/common';
import { PermissionService } from 'src/permission/permission.service';

@Injectable()
export class PermissionSeed {
  constructor(private permService: PermissionService) {}

  async run() {
    const resources = ['user', 'role', 'product', 'category', 'tag'];
    for (const res of resources) {
      await this.permService.seedCrudForResource(res);
    }
  }
}