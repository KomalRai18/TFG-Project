import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from '../role/db/role.schema';
import { Permission, PermissionDocument } from '../permission/db/permission.schema';
import { User, UserDocument } from '../user/db/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
    @InjectModel(Permission.name) private permissionModel: Model<PermissionDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedSuperAdminRole();
    await this.seedNewSuperAdminUser();
  }

  private async seedSuperAdminRole() {
    const superRole = await this.roleModel.findOne({ name: 'Super Admin' }).exec();
    if (superRole) return;

    const allPermissions = await this.permissionModel.find().exec();
    const role = new this.roleModel({
      name: 'Super Admin',
      description: 'Full access to everything',
      permissions: allPermissions.map(p => p._id),
    });
    await role.save();
    console.log('Super Admin role created');
  }

  private async seedNewSuperAdminUser() {
    const admin = await this.userModel.findOne({ username: 'admin' }).exec();
    if (admin) return;

    const superRole = await this.roleModel.findOne({ name: 'Super Admin' }).exec();
    if (!superRole) throw new Error('Super Admin role not found');

    const hashed = await bcrypt.hash('komal123', 10);
    await this.userModel.create({
      username: 'admin',
      email: 'komal@gmail.com',
      password: hashed,
      role: superRole._id,
      isActive: true,
    });
    console.log('Super Admin user created: admin / admin123');
  }
}