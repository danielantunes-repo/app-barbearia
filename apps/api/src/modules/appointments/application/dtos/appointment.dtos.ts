import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

const toStringArray = ({ value }: { value: unknown }): string[] => {
  if (Array.isArray(value)) return value as string[];
  if (typeof value === 'string') return value.includes(',') ? value.split(',') : [value];
  return [];
};

export class CreateAppointmentDto {
  @IsUUID() barberId!: string;
  @IsOptional() @IsUUID() clientId?: string;
  @IsOptional() @IsString() @MinLength(2) clientName?: string;
  @IsOptional() @IsString() clientPhone?: string;
  @IsOptional() @IsEmail() clientEmail?: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsUUID(undefined, { each: true })
  serviceIds!: string[];

  @IsDateString()
  startAt!: string;

  @IsOptional() @IsString() notes?: string;
}

export class UpdateAppointmentDto {
  @IsOptional() @IsDateString() startAt?: string;
  @IsOptional() @IsArray() @IsUUID(undefined, { each: true }) serviceIds?: string[];
  @IsOptional() @IsString() notes?: string;
}

export class CancelAppointmentDto {
  @IsOptional() @IsString() reason?: string;
}

export class AvailabilityQueryDto {
  @IsOptional() @IsUUID() barberId?: string;

  @Transform(toStringArray)
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID(undefined, { each: true })
  serviceIds!: string[];

  @IsDateString()
  date!: string;
}
