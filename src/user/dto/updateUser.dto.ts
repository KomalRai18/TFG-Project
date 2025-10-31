
import { IsOptional, IsEmail, IsString, IsMongoId } from 'class-validator';

// Extends CreateUserDto but makes all fields optional
export class UpdateUserDto {
  // You can override or add extra validation if needed
  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsMongoId()
  role?: string;
}