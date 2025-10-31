import { IsNotEmpty, IsString } from 'class-validator';

export class CreatePermissionDto {
  @IsNotEmpty()
  @IsString()
  action: string; // e.g. "user:create"

  @IsNotEmpty()
  @IsString()
  resource: string; // e.g. "user"

  @IsString()
  description?: string;
}