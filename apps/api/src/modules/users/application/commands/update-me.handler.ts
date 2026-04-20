import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import type { UserResponse } from '@dap-barber/shared-types';

import { PrismaService } from '../../../../shared/prisma/prisma.service';
import { UserMapper } from '../mappers/user.mapper';

import { UpdateMeCommand } from './update-me.command';

@CommandHandler(UpdateMeCommand)
export class UpdateMeHandler implements ICommandHandler<UpdateMeCommand, UserResponse> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: UpdateMeCommand): Promise<UserResponse> {
    const user = await this.prisma.user.update({
      where: { id: command.userId },
      data: command.data,
      include: { barbershop: { select: { slug: true } } },
    });
    return UserMapper.toResponse(user);
  }
}
