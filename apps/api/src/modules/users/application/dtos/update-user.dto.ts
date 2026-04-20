import { IsEnum, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';
import { ThemePreference } from '@dap-barber/shared-types';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsUrl()
  avatarUrl?: string;
}

export class UpdatePasswordDto {
  @IsString()
  currentPassword!: string;

  @IsString()
  @MinLength(6)
  newPassword!: string;
}

export class UpdateThemeDto {
  @IsEnum(ThemePreference)
  theme!: ThemePreference;
}
