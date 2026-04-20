import { Body, Controller, Get, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import type { UserResponse } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { UpdateMeCommand } from '../application/commands/update-me.command';
import { UpdatePasswordCommand } from '../application/commands/update-password.command';
import { UpdateThemeCommand } from '../application/commands/update-theme.command';
import {
  UpdatePasswordDto,
  UpdateThemeDto,
  UpdateUserDto,
} from '../application/dtos/update-user.dto';
import { GetMeQuery } from '../application/queries/get-me.query';

@Controller('users')
export class UsersController {
  constructor(private readonly commandBus: CommandBus, private readonly queryBus: QueryBus) {}

  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser): Promise<UserResponse> {
    return this.queryBus.execute(new GetMeQuery(user.id));
  }

  @Patch('me')
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponse> {
    return this.commandBus.execute(new UpdateMeCommand(user.id, dto));
  }

  @Patch('me/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  updatePassword(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdatePasswordDto): Promise<void> {
    return this.commandBus.execute(
      new UpdatePasswordCommand(user.id, dto.currentPassword, dto.newPassword),
    );
  }

  @Patch('me/theme')
  @HttpCode(HttpStatus.NO_CONTENT)
  updateTheme(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateThemeDto): Promise<void> {
    return this.commandBus.execute(new UpdateThemeCommand(user.id, dto.theme));
  }
}
