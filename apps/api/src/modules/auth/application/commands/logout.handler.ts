import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { RefreshTokenRepository } from '../../infrastructure/repositories/refresh-token.repository';

import { LogoutCommand } from './logout.command';

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand, void> {
  constructor(private readonly refreshRepo: RefreshTokenRepository) {}

  async execute(command: LogoutCommand): Promise<void> {
    if (!command.refreshToken) return;
    await this.refreshRepo.revoke(command.refreshToken);
  }
}
