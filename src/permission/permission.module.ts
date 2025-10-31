import { Module } from '@nestjs/common';
import { PermissionService } from './permission.service';
import { Permission, PermissionSchema } from './db/permission.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionController } from './permission.controller';
import { SeedService } from 'src/seed/seed.service';
import { PermissionSeed } from 'src/common/seeds/permission.seed';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Permission.name, schema: PermissionSchema },   // <-- THIS LINE WAS MISSING
    ]),
  ],
  providers: [PermissionService, PermissionSeed],
  controllers: [PermissionController],
  exports: [PermissionService, PermissionSeed],
})
export class PermissionModule {}
