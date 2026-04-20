import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PaymentMethod } from '@dap-barber/shared-types';

export class CreateTransactionItemDto {
  @IsOptional() @IsUUID() serviceId?: string;
  @IsString() @MinLength(2) description!: string;
  @IsNumber() @Min(0) unitPrice!: number;
  @IsOptional() @IsInt() @Min(1) quantity?: number;
}

export class OpenTransactionDto {
  @IsOptional() @IsUUID() appointmentId?: string;
  @IsOptional() @IsUUID() clientId?: string;
  @IsOptional() @IsUUID() barberId?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTransactionItemDto)
  items?: CreateTransactionItemDto[];
}

export class AddItemDto {
  @IsOptional() @IsUUID() serviceId?: string;
  @IsString() @MinLength(2) description!: string;
  @IsNumber() @Min(0) unitPrice!: number;
  @IsOptional() @IsInt() @Min(1) quantity?: number;
}

export class UpdateTransactionDto {
  @IsOptional() @IsNumber() @Min(0) discount?: number;
  @IsOptional() @IsNumber() @Min(0) tip?: number;
  @IsOptional() @IsString() notes?: string;
}

export class RegisterPaymentDto {
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsOptional() @IsString() pixTxid?: string;
  @IsOptional() @IsString() cardLast4?: string;
}
