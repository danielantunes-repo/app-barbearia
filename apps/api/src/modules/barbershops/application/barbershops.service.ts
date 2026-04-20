import { Injectable } from '@nestjs/common';
import { ForbiddenError, NotFoundError } from '@dap-barber/domain';
import type { BarbershopResponse } from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';

import type { UpdateBarbershopDto, UpdateBusinessHoursDto } from './dtos/barbershop.dtos';
import { BarbershopMapper } from './mappers/barbershop.mapper';

@Injectable()
export class BarbershopsService {
  constructor(private readonly prisma: PrismaService) {}

  async getBySlug(slug: string): Promise<BarbershopResponse> {
    const shop = await this.prisma.barbershop.findFirst({
      where: { slug, deletedAt: null },
      include: { businessHours: { orderBy: { weekday: 'asc' } } },
    });
    if (!shop) throw new NotFoundError('Barbershop', slug);
    return BarbershopMapper.toResponse(shop);
  }

  async getCurrent(barbershopId: string | null): Promise<BarbershopResponse> {
    if (!barbershopId) throw new NotFoundError('Barbershop');
    const shop = await this.prisma.barbershop.findFirst({
      where: { id: barbershopId, deletedAt: null },
      include: { businessHours: { orderBy: { weekday: 'asc' } } },
    });
    if (!shop) throw new NotFoundError('Barbershop', barbershopId);
    return BarbershopMapper.toResponse(shop);
  }

  async update(
    barbershopId: string | null,
    dto: UpdateBarbershopDto,
  ): Promise<BarbershopResponse> {
    if (!barbershopId) throw new ForbiddenError('No barbershop in context');
    const shop = await this.prisma.barbershop.update({
      where: { id: barbershopId },
      data: dto,
      include: { businessHours: { orderBy: { weekday: 'asc' } } },
    });
    return BarbershopMapper.toResponse(shop);
  }

  async updateHours(
    barbershopId: string | null,
    dto: UpdateBusinessHoursDto,
  ): Promise<BarbershopResponse> {
    if (!barbershopId) throw new ForbiddenError('No barbershop in context');
    await this.prisma.$transaction(
      dto.hours.map((h) =>
        this.prisma.businessHour.upsert({
          where: { barbershopId_weekday: { barbershopId, weekday: h.weekday } },
          update: { openTime: h.openTime, closeTime: h.closeTime, isClosed: h.isClosed },
          create: {
            barbershopId,
            weekday: h.weekday,
            openTime: h.openTime,
            closeTime: h.closeTime,
            isClosed: h.isClosed,
          },
        }),
      ),
    );
    return this.getCurrent(barbershopId);
  }
}
