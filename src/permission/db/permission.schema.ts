import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PermissionDocument = Permission & Document;

@Schema({ timestamps: true })
export class Permission {
  @Prop({ required: true, unique: true })
  action: string;          // e.g. "user:create"

  @Prop({ required: true })
  resource: string;        // e.g. "user", "role", "product"

  @Prop()
  description?: string;
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);

// Compound unique index – one action per resource
PermissionSchema.index({ action: 1, resource: 1 }, { unique: true });