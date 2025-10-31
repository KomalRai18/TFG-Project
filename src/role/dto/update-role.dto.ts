import { IsNotEmpty, IsString, IsArray, IsMongoId, IsOptional } from 'class-validator';

export class UpdateRoleDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @IsMongoId({ each: true })
  permissions: string[]; // array of Permission ObjectIds
}