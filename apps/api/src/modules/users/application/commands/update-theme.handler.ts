import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { PrismaService } from '../../../../shared/prisma/prisma.service';

import { UpdateThemeCommand } from './update-theme.command';

@CommandHandler(UpdateThemeCommand)
export class UpdateThemeHandler implements ICommandHandler<UpdateThemeCommand, void> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: UpdateThemeCommand): Promise<void> {
    await this.prisma.user.update({
      where: { id: command.userId },
      data: { theme: command.theme },
    });
  }
}
