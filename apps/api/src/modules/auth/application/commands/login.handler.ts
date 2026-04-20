import { ConfigService } from '@nestjs/config';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import type {
  AuthResponse,
  ThemePreference,
  UserResponse,
  UserRole,
  UserStatus,
} from '@dap-barber/shared-types';

import { PrismaService } from '../../../../shared/prisma/prisma.service';
import { PasswordHasher } from '../../domain/services/password-hasher.service';
import { InvalidCredentialsError, UserSuspendedError } from '../../domain/errors/auth-errors';
import { RefreshTokenRepository } from '../../infrastructure/repositories/refresh-token.repository';

import { LoginCommand } from './login.command';

export interface LoginResult extends AuthResponse {
  refreshToken: string;
}

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand, LoginResult> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: PasswordHasher,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly refreshRepo: RefreshTokenRepository,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const user = await this.prisma.user.findFirst({
      where: { email: command.email.toLowerCase(), deletedAt: null },
      include: { barbershop: { select: { slug: true } } },
    });

    if (!user || !user.passwordHash) throw new InvalidCredentialsError();
    if (user.status === 'SUSPENDED') throw new UserSuspendedError();

    const ok = await this.hasher.compare(command.password, user.passwordHash);
    if (!ok) throw new InvalidCredentialsError();

    const accessToken = this.jwt.sign(
      { sub: user.id, email: user.email, role: user.role, barbershopId: user.barbershopId },
      {
        secret: this.config.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.get<string>('JWT_ACCESS_EXPIRATION', '15m'),
      } as JwtSignOptions,
    );

    const refreshToken = this.jwt.sign(
      { sub: user.id },
      {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
      } as JwtSignOptions,
    );

    await this.refreshRepo.save({
      userId: user.id,
      token: refreshToken,
      userAgent: command.userAgent,
      ipAddress: command.ipAddress,
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const userResponse: UserResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role as UserRole,
      status: user.status as UserStatus,
      theme: user.theme as ThemePreference,
      avatarUrl: user.avatarUrl,
      barbershopId: user.barbershopId,
      barbershopSlug: user.barbershop?.slug ?? null,
      emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
      lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
    };

    return { accessToken, refreshToken, user: userResponse };
  }
}
