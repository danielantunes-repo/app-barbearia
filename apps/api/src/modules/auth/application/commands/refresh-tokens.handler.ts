import { ConfigService } from '@nestjs/config';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';

import { PrismaService } from '../../../../shared/prisma/prisma.service';
import { RefreshTokenInvalidError } from '../../domain/errors/auth-errors';
import { RefreshTokenRepository } from '../../infrastructure/repositories/refresh-token.repository';

import { RefreshTokensCommand } from './refresh-tokens.command';

@CommandHandler(RefreshTokensCommand)
export class RefreshTokensHandler implements ICommandHandler<RefreshTokensCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly refreshRepo: RefreshTokenRepository,
  ) {}

  async execute(command: RefreshTokensCommand) {
    const isValid = await this.refreshRepo.validate(command.oldToken, command.userId);
    if (!isValid) throw new RefreshTokenInvalidError();

    const user = await this.prisma.user.findFirst({
      where: { id: command.userId, deletedAt: null },
    });
    if (!user) throw new RefreshTokenInvalidError();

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

    await this.refreshRepo.rotate(command.oldToken, { userId: user.id, token: refreshToken });

    return { accessToken, refreshToken };
  }
}
