import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommandBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import type { AuthResponse, RefreshResponse } from '@dap-barber/shared-types';
import type { Request, Response } from 'express';

import { Public } from '../../../shared/decorators/public.decorator';
import { LoginCommand } from '../application/commands/login.command';
import type { LoginResult } from '../application/commands/login.handler';
import { LogoutCommand } from '../application/commands/logout.command';
import { RefreshTokensCommand } from '../application/commands/refresh-tokens.command';
import { RegisterBarbershopCommand } from '../application/commands/register-barbershop.command';
import { RegisterClientCommand } from '../application/commands/register-client.command';
import { LoginDto } from '../application/dtos/login.dto';
import { RegisterBarbershopDto } from '../application/dtos/register-barbershop.dto';
import { RegisterClientDto } from '../application/dtos/register-client.dto';

import { JwtRefreshGuard } from './guards/jwt-refresh.guard';

const REFRESH_COOKIE = 'dap_refresh';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

@Controller('auth')
export class AuthController {
  constructor(private readonly commandBus: CommandBus, private readonly config: ConfigService) {}

  private setRefreshCookie(res: Response, token: string) {
    res.cookie(REFRESH_COOKIE, token, {
      httpOnly: true,
      secure: this.config.get<string>('COOKIE_SECURE') === 'true',
      sameSite: 'lax',
      domain: this.config.get<string>('COOKIE_DOMAIN'),
      maxAge: SEVEN_DAYS_MS,
      path: '/',
    });
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined;
    const ip = req.ip;
    const result = await this.commandBus.execute<LoginCommand, LoginResult>(
      new LoginCommand(dto.email, dto.password, ua, ip),
    );
    this.setRefreshCookie(res, result.refreshToken);
    return { accessToken: result.accessToken, user: result.user };
  }

  @Public()
  @Post('register/barbershop')
  @HttpCode(HttpStatus.CREATED)
  async registerBarbershop(@Body() dto: RegisterBarbershopDto) {
    return this.commandBus.execute(
      new RegisterBarbershopCommand(
        dto.ownerEmail,
        dto.ownerPassword,
        dto.ownerName,
        dto.barbershopName,
        dto.barbershopSlug,
        dto.phone,
      ),
    );
  }

  @Public()
  @Post('register/client')
  @HttpCode(HttpStatus.CREATED)
  async registerClient(@Body() dto: RegisterClientDto) {
    return this.commandBus.execute(
      new RegisterClientCommand(dto.email, dto.password, dto.name, dto.phone, dto.barbershopSlug),
    );
  }

  @Public()
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request & { user: { id: string; refreshToken: string } },
    @Res({ passthrough: true }) res: Response,
  ): Promise<RefreshResponse> {
    const { accessToken, refreshToken } = await this.commandBus.execute<
      RefreshTokensCommand,
      { accessToken: string; refreshToken: string }
    >(new RefreshTokensCommand(req.user.id, req.user.refreshToken));
    this.setRefreshCookie(res, refreshToken);
    return { accessToken };
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (token) await this.commandBus.execute(new LogoutCommand(token));
    res.clearCookie(REFRESH_COOKIE, { path: '/' });
  }

  @Public()
  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleAuth() {
    // handled by passport
  }

  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  googleCallback(@Res({ passthrough: true }) res: Response) {
    const frontend = this.config.get<string>('FRONTEND_URL', 'http://localhost:3000');
    res.redirect(`${frontend}/auth/google/success`);
  }
}
