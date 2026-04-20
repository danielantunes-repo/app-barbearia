import { Injectable } from '@nestjs/common';
import { ConflictError, ForbiddenError, NotFoundError, Phone } from '@dap-barber/domain';
import type { ClientResponse } from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';

import type { CreateClientDto, UpdateClientDto } from './dtos/client.dtos';
import { ClientMapper } from './mappers/client.mapper';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  private ensureShop(id: string | null): string {
    if (!id) throw new ForbiddenError('No barbershop in context');
    return id;
  }

  async list(
    barbershopId: string | null,
    search?: string,
  ): Promise<ClientResponse[]> {
    const shopId = this.ensureShop(barbershopId);
    const items = await this.prisma.client.findMany({
      where: {
        barbershopId: shopId,
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search } },
              ],
            }
          : {}),
      },
      orderBy: { name: 'asc' },
      take: 100,
    });
    return items.map(ClientMapper.toResponse);
  }

  async byId(barbershopId: string | null, id: string): Promise<ClientResponse> {
    const shopId = this.ensureShop(barbershopId);
    const client = await this.prisma.client.findFirst({
      where: { id, barbershopId: shopId, deletedAt: null },
    });
    if (!client) throw new NotFoundError('Client', id);
    return ClientMapper.toResponse(client);
  }

  async create(barbershopId: string | null, dto: CreateClientDto): Promise<ClientResponse> {
    const shopId = this.ensureShop(barbershopId);
    const phone = Phone.create(dto.phone).value;

    const existing = await this.prisma.client.findFirst({
      where: { barbershopId: shopId, phone, deletedAt: null },
    });
    if (existing) throw new ConflictError(`Cliente ja existe com telefone ${phone}`);

    const client = await this.prisma.client.create({
      data: {
        barbershopId: shopId,
        name: dto.name,
        email: dto.email,
        phone,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        notes: dto.notes,
        tags: dto.tags ?? [],
      },
    });
    return ClientMapper.toResponse(client);
  }

  async update(
    barbershopId: string | null,
    id: string,
    dto: UpdateClientDto,
  ): Promise<ClientResponse> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);
    const phone = dto.phone ? Phone.create(dto.phone).value : undefined;
    const client = await this.prisma.client.update({
      where: { id },
      data: {
        ...dto,
        phone,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      },
    });
    return ClientMapper.toResponse(client);
  }

  async remove(barbershopId: string | null, id: string): Promise<void> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);
    await this.prisma.client.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async history(barbershopId: string | null, id: string) {
    const shopId = this.ensureShop(barbershopId);
    const client = await this.byId(shopId, id);
    const appointments = await this.prisma.appointment.findMany({
      where: { clientId: id, barbershopId: shopId, deletedAt: null },
      include: {
        barber: true,
        services: { include: { service: true } },
      },
      orderBy: { startAt: 'desc' },
      take: 50,
    });
    return {
      client,
      appointments: appointments.map((a) => ({
        id: a.id,
        startAt: a.startAt.toISOString(),
        status: a.status,
        barberName: a.barber.displayName,
        totalPrice: Number(a.totalPrice),
        services: a.services.map((s) => s.service.name),
      })),
    };
  }
}
