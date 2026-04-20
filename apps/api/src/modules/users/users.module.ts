import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { GetMeHandler } from './application/queries/get-me.handler';
import { UpdateMeHandler } from './application/commands/update-me.handler';
import { UpdatePasswordHandler } from './application/commands/update-password.handler';
import { UpdateThemeHandler } from './application/commands/update-theme.handler';
import { UsersController } from './presentation/users.controller';
import { AuthModule } from '../auth/auth.module';

const Handlers = [GetMeHandler, UpdateMeHandler, UpdatePasswordHandler, UpdateThemeHandler];

@Module({
  imports: [CqrsModule, AuthModule],
  controllers: [UsersController],
  providers: [...Handlers],
})
export class UsersModule {}
