import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Permission, PermissionDocument } from './db/permission.schema';
import { CreatePermissionDto } from './dto/create-permission.dto';

@Injectable()
export class PermissionService {
  constructor(
    @InjectModel(Permission.name)
    private permissionModel: Model<PermissionDocument>,
  ) {}

  /** Create a single permission */
  async create(dto: CreatePermissionDto): Promise<Permission> {
    const exists = await this.permissionModel
      .findOne({ action: dto.action, resource: dto.resource })
      .exec();

    if (exists) {
      throw new ConflictException(
        `Permission ${dto.action} on ${dto.resource} already exists`,
      );
    }

    const created = new this.permissionModel(dto);
    return created.save();
  }

  /** Helper – generate standard CRUD set for a resource */
  async seedCrudForResource(resource: string, description?: string) {
    const actions = ['create', 'read', 'update', 'delete'];
    const promises = actions.map((act) =>
      this.create({
        action: `${resource}:${act}`,
        resource,
        description: description ?? `${act} ${resource}`,
      }).catch(() => null), // ignore if already seeded
    );
    return Promise.all(promises);
  }

  /** Find by action string (used by guard) */
  async findByAction(action: string): Promise<Permission | null> {
    return this.permissionModel.findOne({ action }).exec();
  }

  async findAll(): Promise<Permission[]> {
    return this.permissionModel.find().exec();
  }

  async findOne(id: string): Promise<Permission> {
    const doc = await this.permissionModel.findById(id).exec();
    if (!doc) throw new NotFoundException('Permission not found');
    return doc;
  }
}