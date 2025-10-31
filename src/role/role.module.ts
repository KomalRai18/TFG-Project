import { Module } from '@nestjs/common';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { Role, RoleSchema } from './db/role.schema';
import { MongooseModule } from '@nestjs/mongoose';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Role.name, schema: RoleSchema },   // <-- THIS LINE WAS MISSING
    ]),
  ],
  providers: [RoleService],
  controllers: [RoleController]
})
export class RoleModule {}
