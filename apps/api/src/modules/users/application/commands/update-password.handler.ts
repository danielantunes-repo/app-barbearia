import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ValidationError, NotFoundError } from '@dap-barber/domain';

import { PrismaService } from '../../../../shared/prisma/prisma.service';
import { PasswordHasher } from '../../../auth/domain/services/password-hasher.service';
import { InvalidCredentialsError } from '../../../auth/domain/errors/auth-errors';

import { UpdatePasswordCommand } from './update-password.command';

@CommandHandler(UpdatePasswordCommand)
export class UpdatePasswordHandler implements ICommandHandler<UpdatePasswordCommand, void> {
  constructor(private readonly prisma: PrismaService, private readonly hasher: PasswordHasher) {}

  async execute(command: UpdatePasswordCommand): Promise<void> {
    if (command.newPassword.length < 6) {
      throw new ValidationError('New password must be at least 6 characters');
    }
    const user = await this.prisma.user.findFirst({
      where: { id: command.userId, deletedAt: null },
    });
    if (!user) throw new NotFoundError('User', command.userId);
    if (!user.passwordHash) throw new InvalidCredentialsError();

    const ok = await this.hasher.compare(command.currentPassword, user.passwordHash);
    if (!ok) throw new InvalidCredentialsError();

    const passwordHash = await this.hasher.hash(command.newPassword);
    await this.prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  }
}
