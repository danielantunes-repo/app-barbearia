import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-jwt';

import { RefreshTokenInvalidError } from '../../domain/errors/auth-errors';

interface JwtRefreshPayload {
  sub: string;
}

const extractRefreshToken = (req: Request): string | null => {
  const token = req?.cookies?.['dap_refresh'];
  return typeof token === 'string' ? token : null;
};

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: extractRefreshToken,
      secretOrKey: config.get<string>('JWT_REFRESH_SECRET') ?? 'change-me-refresh',
      ignoreExpiration: false,
      passReqToCallback: true,
    });
  }

  validate(req: Request, payload: JwtRefreshPayload) {
    const token = extractRefreshToken(req);
    if (!token) throw new RefreshTokenInvalidError();
    return { id: payload.sub, refreshToken: token };
  }
}
