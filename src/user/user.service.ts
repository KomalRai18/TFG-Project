import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './db/user.schema';
import { CreateUserDto } from './dto/createUser.dto'
import { UpdateUserDto } from './dto/updateUser.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';

import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  /* ------------------------------------------------------------------ */
  /*  PUBLIC CRUD (unchanged)                                           */
  /* ------------------------------------------------------------------ */
  async create(dto: CreateUserDto): Promise<User> {
    const hashed = await bcrypt.hash(dto.password, 10);
    const created = new this.userModel({ ...dto, password: hashed });
    return created.save();
  }

  async findAll(): Promise<User[]> {
    return this.userModel.find().exec();
  }

  async findOne(id: string): Promise<User> {
    const doc = await this.userModel.findById(id).exec();
    if (!doc) throw new NotFoundException('User not found');
    return doc;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const doc = await this.userModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    if (!doc) throw new NotFoundException('User not found');
    return doc;
  }

  async findByEmail(email: string): Promise<User | null> {
  return this.userModel.findOne({ email }).exec();
}

  async changePassword(
    id: string,
    dto: ChangePasswordDto,
  ): Promise<User | null> {
    const user = await this.findOne(id);

    const match = await bcrypt.compare(dto.oldPassword, user.password);
    if (!match) {
      throw new UnauthorizedException('Old password is incorrect');
    }

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    return this.userModel
      .findByIdAndUpdate(id, { password: hashed }, { new: true })
      .exec();
  }

  async delete(id: string): Promise<User> {
    const doc = await this.userModel.findByIdAndDelete(id).exec();
    if (!doc) throw new NotFoundException('User not found');
    return doc;
  }

  /* ------------------------------------------------------------------ */
  /*  NEW HELPERS – used by JwtStrategy                                 */
  /* ------------------------------------------------------------------ */

  /** Return the raw Mongoose model (for custom queries inside strategy) */
  getModel(): Model<UserDocument> {
    return this.userModel;
  }

  /** One-query fetch with role + permissions populated */
  async findOnePopulated(id: string): Promise<User | null> {
    return this.userModel
      .findById(id)
      .populate({
        path: 'role',
        populate: { path: 'permissions' },
      })
      .exec();
  }
}