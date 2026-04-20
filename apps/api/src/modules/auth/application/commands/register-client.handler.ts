import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Email, NotFoundError, Phone } from '@dap-barber/domain';

import { PrismaService } from '../../../../shared/prisma/prisma.service';
import { EmailAlreadyInUseError } from '../../domain/errors/auth-errors';
import { PasswordHasher } from '../../domain/services/password-hasher.service';

import { RegisterClientCommand } from './register-client.command';

@CommandHandler(RegisterClientCommand)
export class RegisterClientHandler implements ICommandHandler<RegisterClientCommand> {
  constructor(private readonly prisma: PrismaService, private readonly hasher: PasswordHasher) {}

  async execute(command: RegisterClientCommand): Promise<{ userId: string }> {
    const email = Email.create(command.email).value;
    const phone = Phone.create(command.phone).value;

    const existing = await this.prisma.user.findFirst({ where: { email, deletedAt: null } });
    if (existing) throw new EmailAlreadyInUseError();

    let barbershopId: string | null = null;
    if (command.barbershopSlug) {
      const shop = await this.prisma.barbershop.findFirst({
        where: { slug: command.barbershopSlug.toLowerCase(), deletedAt: null },
      });
      if (!shop) throw new NotFoundError('Barbershop', command.barbershopSlug);
      barbershopId = shop.id;
    }

    const passwordHash = await this.hasher.hash(command.password);

    const { user } = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          name: command.name,
          phone,
          passwordHash,
          role: 'CLIENT',
          barbershopId,
        },
      });

      if (barbershopId) {
        await tx.client.upsert({
          where: { barbershopId_phone: { barbershopId, phone } },
          update: { userId: user.id, email, name: command.name },
          create: {
            userId: user.id,
            barbershopId,
            name: command.name,
            email,
            phone,
          },
        });
      }

      return { user };
    });

    return { userId: user.id };
  }
}
