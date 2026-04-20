import { IsEmail, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegisterBarbershopDto {
  @IsEmail()
  ownerEmail!: string;

  @IsString()
  @MinLength(6)
  ownerPassword!: string;

  @IsString()
  @MinLength(2)
  ownerName!: string;

  @IsString()
  @MinLength(2)
  barbershopName!: string;

  @IsString()
  @Matches(/^[a-z0-9-]+$/, { message: 'slug must be lowercase letters, numbers and dashes only' })
  barbershopSlug!: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
