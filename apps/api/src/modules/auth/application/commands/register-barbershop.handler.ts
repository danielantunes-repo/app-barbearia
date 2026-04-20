import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Email } from '@dap-barber/domain';

import { PrismaService } from '../../../../shared/prisma/prisma.service';
import { BarbershopSlugTakenError, EmailAlreadyInUseError } from '../../domain/errors/auth-errors';
import { PasswordHasher } from '../../domain/services/password-hasher.service';

import { RegisterBarbershopCommand } from './register-barbershop.command';

@CommandHandler(RegisterBarbershopCommand)
export class RegisterBarbershopHandler implements ICommandHandler<RegisterBarbershopCommand> {
  constructor(private readonly prisma: PrismaService, private readonly hasher: PasswordHasher) {}

  async execute(command: RegisterBarbershopCommand): Promise<{ userId: string; barbershopId: string; barbershopSlug: string }> {
    const email = Email.create(command.ownerEmail).value;
    const slug = command.barbershopSlug.toLowerCase();

    const [existingEmail, existingSlug] = await Promise.all([
      this.prisma.user.findFirst({ where: { email, deletedAt: null } }),
      this.prisma.barbershop.findFirst({ where: { slug, deletedAt: null } }),
    ]);

    if (existingEmail) throw new EmailAlreadyInUseError();
    if (existingSlug) throw new BarbershopSlugTakenError(slug);

    const passwordHash = await this.hasher.hash(command.ownerPassword);

    const { user, barbershop } = await this.prisma.$transaction(async (tx) => {
      const barbershop = await tx.barbershop.create({
        data: {
          name: command.barbershopName,
          slug,
          phone: command.phone,
        },
      });

      const weekdays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'] as const;
      await tx.businessHour.createMany({
        data: weekdays.map((weekday) => ({
          barbershopId: barbershop.id,
          weekday,
          openTime: '09:00',
          closeTime: weekday === 'SATURDAY' ? '18:00' : '20:00',
        })),
      });

      const user = await tx.user.create({
        data: {
          email,
          name: command.ownerName,
          passwordHash,
          role: 'OWNER',
          barbershopId: barbershop.id,
          emailVerifiedAt: new Date(),
        },
      });

      return { user, barbershop };
    });

    return { userId: user.id, barbershopId: barbershop.id, barbershopSlug: barbershop.slug };
  }
}
