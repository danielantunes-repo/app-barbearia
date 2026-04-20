import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

import { PrismaService } from '../../../../shared/prisma/prisma.service';

interface SaveOptions {
  userId: string;
  token: string;
  userAgent?: string;
  ipAddress?: string;
}

@Injectable()
export class RefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(opts: SaveOptions): Promise<void> {
    const tokenHash = await bcrypt.hash(opts.token, 6);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.prisma.refreshToken.create({
      data: {
        userId: opts.userId,
        tokenHash,
        expiresAt,
        userAgent: opts.userAgent,
        ipAddress: opts.ipAddress,
      },
    });
  }

  async validate(token: string, userId: string): Promise<boolean> {
    const active = await this.prisma.refreshToken.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
    for (const record of active) {
      if (await bcrypt.compare(token, record.tokenHash)) return true;
    }
    return false;
  }

  async rotate(oldToken: string, next: SaveOptions): Promise<void> {
    await this.revoke(oldToken);
    await this.save(next);
  }

  async revoke(token: string): Promise<void> {
    const active = await this.prisma.refreshToken.findMany({
      where: { revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    for (const record of active) {
      if (await bcrypt.compare(token, record.tokenHash)) {
        await this.prisma.refreshToken.update({
          where: { id: record.id },
          data: { revokedAt: new Date() },
        });
        return;
      }
    }
  }
}
