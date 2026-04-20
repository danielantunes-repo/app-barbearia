import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { WeekDay } from '@dap-barber/shared-types';

export class UpdateBarbershopDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() logoUrl?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() cnpj?: string;
  @IsOptional() @IsString() addressLine?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() state?: string;
  @IsOptional() @IsString() zipCode?: string;
}

export class BusinessHourDto {
  @IsEnum(WeekDay)
  weekday!: WeekDay;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  openTime!: string;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  closeTime!: string;

  @IsBoolean()
  isClosed!: boolean;
}

export class UpdateBusinessHoursDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BusinessHourDto)
  hours!: BusinessHourDto[];
}
