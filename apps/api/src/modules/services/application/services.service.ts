import { Injectable } from '@nestjs/common';
import { ForbiddenError, NotFoundError } from '@dap-barber/domain';
import type { ServiceResponse } from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';

import type { CreateServiceDto, UpdateServiceDto } from './dtos/service.dtos';
import { ServiceMapper } from './mappers/service.mapper';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  private ensureShop(barbershopId: string | null): string {
    if (!barbershopId) throw new ForbiddenError('No barbershop in context');
    return barbershopId;
  }

  async list(barbershopId: string | null, onlyActive = false): Promise<ServiceResponse[]> {
    const shopId = this.ensureShop(barbershopId);
    const items = await this.prisma.service.findMany({
      where: {
        barbershopId: shopId,
        deletedAt: null,
        ...(onlyActive ? { active: true } : {}),
      },
      include: { category: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return items.map(ServiceMapper.toResponse);
  }

  async listPublic(barbershopSlug: string): Promise<ServiceResponse[]> {
    const shop = await this.prisma.barbershop.findFirst({
      where: { slug: barbershopSlug, deletedAt: null },
      select: { id: true },
    });
    if (!shop) throw new NotFoundError('Barbershop', barbershopSlug);
    return this.list(shop.id, true);
  }

  async byId(barbershopId: string | null, id: string): Promise<ServiceResponse> {
    const shopId = this.ensureShop(barbershopId);
    const service = await this.prisma.service.findFirst({
      where: { id, barbershopId: shopId, deletedAt: null },
      include: { category: true },
    });
    if (!service) throw new NotFoundError('Service', id);
    return ServiceMapper.toResponse(service);
  }

  async create(barbershopId: string | null, dto: CreateServiceDto): Promise<ServiceResponse> {
    const shopId = this.ensureShop(barbershopId);
    const service = await this.prisma.service.create({
      data: { barbershopId: shopId, ...dto },
      include: { category: true },
    });
    return ServiceMapper.toResponse(service);
  }

  async update(
    barbershopId: string | null,
    id: string,
    dto: UpdateServiceDto,
  ): Promise<ServiceResponse> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);
    const service = await this.prisma.service.update({
      where: { id },
      data: dto,
      include: { category: true },
    });
    return ServiceMapper.toResponse(service);
  }

  async remove(barbershopId: string | null, id: string): Promise<void> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);
    await this.prisma.service.update({
      where: { id },
      data: { deletedAt: new Date(), active: false },
    });
  }
}
