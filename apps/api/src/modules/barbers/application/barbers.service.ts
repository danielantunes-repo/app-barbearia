import { Injectable } from '@nestjs/common';
import { Email, ForbiddenError, NotFoundError } from '@dap-barber/domain';
import type { BarberResponse } from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PasswordHasher } from '../../auth/domain/services/password-hasher.service';
import { EmailAlreadyInUseError } from '../../auth/domain/errors/auth-errors';

import type {
  CreateBarberDto,
  UpdateBarberDto,
  UpdateBarberSchedulesDto,
} from './dtos/barber.dtos';
import { BarberMapper } from './mappers/barber.mapper';

const RELATIONS = {
  user: true,
  schedules: { orderBy: { weekday: 'asc' as const } },
  services: { include: { service: true } },
};

@Injectable()
export class BarbersService {
  constructor(private readonly prisma: PrismaService, private readonly hasher: PasswordHasher) {}

  private ensureShop(id: string | null): string {
    if (!id) throw new ForbiddenError('No barbershop in context');
    return id;
  }

  async list(barbershopId: string | null, onlyActive = false): Promise<BarberResponse[]> {
    const shopId = this.ensureShop(barbershopId);
    const barbers = await this.prisma.barber.findMany({
      where: {
        barbershopId: shopId,
        deletedAt: null,
        ...(onlyActive ? { active: true } : {}),
      },
      include: RELATIONS,
      orderBy: { createdAt: 'asc' },
    });
    return barbers.map(BarberMapper.toResponse);
  }

  async listPublic(barbershopSlug: string): Promise<BarberResponse[]> {
    const shop = await this.prisma.barbershop.findFirst({
      where: { slug: barbershopSlug, deletedAt: null },
      select: { id: true },
    });
    if (!shop) throw new NotFoundError('Barbershop', barbershopSlug);
    return this.list(shop.id, true);
  }

  async byId(barbershopId: string | null, id: string): Promise<BarberResponse> {
    const shopId = this.ensureShop(barbershopId);
    const barber = await this.prisma.barber.findFirst({
      where: { id, barbershopId: shopId, deletedAt: null },
      include: RELATIONS,
    });
    if (!barber) throw new NotFoundError('Barber', id);
    return BarberMapper.toResponse(barber);
  }

  async create(barbershopId: string | null, dto: CreateBarberDto): Promise<BarberResponse> {
    const shopId = this.ensureShop(barbershopId);
    const email = Email.create(dto.email).value;

    const existing = await this.prisma.user.findFirst({ where: { email, deletedAt: null } });
    if (existing) throw new EmailAlreadyInUseError();

    const passwordHash = await this.hasher.hash(dto.password);

    const barber = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          name: dto.name,
          phone: dto.phone,
          passwordHash,
          role: 'BARBER',
          barbershopId: shopId,
          emailVerifiedAt: new Date(),
        },
      });

      const created = await tx.barber.create({
        data: {
          userId: user.id,
          barbershopId: shopId,
          displayName: dto.displayName,
          bio: dto.bio,
          specialties: dto.specialties ?? [],
          commissionRate: dto.commissionRate ?? 0.5,
        },
      });

      const weekdays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'] as const;
      await tx.barberSchedule.createMany({
        data: weekdays.map((weekday) => ({
          barberId: created.id,
          weekday,
          startTime: '09:00',
          endTime: weekday === 'SATURDAY' ? '18:00' : '20:00',
        })),
      });

      if (dto.serviceIds?.length) {
        await tx.barberService.createMany({
          data: dto.serviceIds.map((serviceId) => ({ barberId: created.id, serviceId })),
          skipDuplicates: true,
        });
      }

      return created;
    });

    return this.byId(shopId, barber.id);
  }

  async update(
    barbershopId: string | null,
    id: string,
    dto: UpdateBarberDto,
  ): Promise<BarberResponse> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);

    const { serviceIds, ...rest } = dto;
    await this.prisma.$transaction(async (tx) => {
      await tx.barber.update({ where: { id }, data: rest });
      if (serviceIds) {
        await tx.barberService.deleteMany({ where: { barberId: id } });
        if (serviceIds.length) {
          await tx.barberService.createMany({
            data: serviceIds.map((serviceId) => ({ barberId: id, serviceId })),
            skipDuplicates: true,
          });
        }
      }
    });

    return this.byId(shopId, id);
  }

  async remove(barbershopId: string | null, id: string): Promise<void> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);
    await this.prisma.barber.update({
      where: { id },
      data: { deletedAt: new Date(), active: false },
    });
  }

  async updateSchedules(
    barbershopId: string | null,
    id: string,
    dto: UpdateBarberSchedulesDto,
  ): Promise<BarberResponse> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);
    await this.prisma.$transaction(
      dto.schedules.map((s) =>
        this.prisma.barberSchedule.upsert({
          where: { barberId_weekday: { barberId: id, weekday: s.weekday } },
          update: { startTime: s.startTime, endTime: s.endTime, isWorking: s.isWorking },
          create: {
            barberId: id,
            weekday: s.weekday,
            startTime: s.startTime,
            endTime: s.endTime,
            isWorking: s.isWorking,
          },
        }),
      ),
    );
    return this.byId(shopId, id);
  }
}
