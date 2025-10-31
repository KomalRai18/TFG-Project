// src/config/config.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppConfigService } from './config.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,           // Makes ConfigService available everywhere
      envFilePath: '.env',      // Loads .env file
    }),
  ],
  providers: [AppConfigService],
})
export class AppConfigModule {}