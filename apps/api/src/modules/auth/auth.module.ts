import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { LoginHandler } from './application/commands/login.handler';
import { LogoutHandler } from './application/commands/logout.handler';
import { RefreshTokensHandler } from './application/commands/refresh-tokens.handler';
import { RegisterBarbershopHandler } from './application/commands/register-barbershop.handler';
import { RegisterClientHandler } from './application/commands/register-client.handler';
import { PasswordHasher } from './domain/services/password-hasher.service';
import { AuthController } from './presentation/auth.controller';
import { GoogleStrategy } from './presentation/strategies/google.strategy';
import { JwtAccessStrategy } from './presentation/strategies/jwt-access.strategy';
import { JwtRefreshStrategy } from './presentation/strategies/jwt-refresh.strategy';
import { RefreshTokenRepository } from './infrastructure/repositories/refresh-token.repository';

const CommandHandlers = [
  LoginHandler,
  LogoutHandler,
  RefreshTokensHandler,
  RegisterBarbershopHandler,
  RegisterClientHandler,
];

@Module({
  imports: [
    CqrsModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions => ({
        secret: config.get<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: config.get<string>('JWT_ACCESS_EXPIRATION', '15m'),
        } as JwtModuleOptions['signOptions'],
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    ...CommandHandlers,
    PasswordHasher,
    RefreshTokenRepository,
    JwtAccessStrategy,
    JwtRefreshStrategy,
    GoogleStrategy,
  ],
  exports: [JwtModule, PasswordHasher],
})
export class AuthModule {}
