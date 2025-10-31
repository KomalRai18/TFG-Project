import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {Role, RoleDocument} from './db/role.schema'
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
@Injectable()
export class RoleService {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) {}

  // CREATE
  async create(dto: CreateRoleDto): Promise<Role> {
    const exists = await this.roleModel.findOne({ name: dto.name }).exec();
    if (exists) {
      throw new ConflictException(`Role with name "${dto.name}" already exists`);
    }

    const created = new this.roleModel(dto);
    return created.save();
  }

  // GET ALL
  async findAll(): Promise<Role[]> {
    return this.roleModel.find().populate('permissions').exec();
  }

  // GET ONE
  async findOne(id: string): Promise<Role> {
    const role = await this.roleModel.findById(id).populate('permissions').exec();
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  // UPDATE
  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    if (dto.name) {
      const exists = await this.roleModel
        .findOne({ name: dto.name, _id: { $ne: id } })
        .exec();
      if (exists) {
        throw new ConflictException(`Role with name "${dto.name}" already exists`);
      }
    }

    const updated = await this.roleModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('permissions')
      .exec();

    if (!updated) throw new NotFoundException('Role not found');
    return updated;
  }

  // DELETE
  async delete(id: string): Promise<Role> {
    const deleted = await this.roleModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new NotFoundException('Role not found');
    return deleted;
  }
}