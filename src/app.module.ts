// src/app.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppConfigModule } from './config/config.module';
import { AppConfigService } from './config/config.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { RoleModule } from './role/role.module';
import { PermissionModule } from './permission/permission.module';
import { ProductsModule } from './products/products.module';
import { CategoryModule } from './category/category.module';
import { SeedModule } from './seed/seed.module';
import { PermissionsGuard } from './common/guards/permission.guard';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CategoryService } from './category/category.service';
import { PermissionController } from './permission/permission.controller';

@Module({
  imports: [
    AppConfigModule, // ← Loads .env + ConfigService

    MongooseModule.forRootAsync({
      imports: [AppConfigModule],
      useFactory: (config: AppConfigService) => ({
        uri: config.mongoUrl,
      }),
      inject: [AppConfigService],
    }),

    AuthModule,
    UserModule,
    RoleModule,
    PermissionModule,
    ProductsModule,
    CategoryModule,
    SeedModule,
  ],
  controllers: [AppController, PermissionController],
  providers: [
    { provide: APP_GUARD, useClass: PermissionsGuard },
    AppService,
    CategoryService,
  ],
})
export class AppModule {}