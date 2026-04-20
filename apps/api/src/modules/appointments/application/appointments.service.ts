import { Injectable } from '@nestjs/common';
import {
  BusinessRuleError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  Phone,
  TimeRange,
} from '@dap-barber/domain';
import type { AppointmentResponse, AppointmentStatus } from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';

import type {
  CancelAppointmentDto,
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from './dtos/appointment.dtos';
import { AppointmentMapper } from './mappers/appointment.mapper';

const RELATIONS = {
  barber: { include: { user: true } },
  client: true,
  services: { include: { service: true }, orderBy: { order: 'asc' as const } },
};

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  private ensureShop(id: string | null): string {
    if (!id) throw new ForbiddenError('No barbershop in context');
    return id;
  }

  async resolveBarbershopBySlug(slug: string): Promise<string> {
    const shop = await this.prisma.barbershop.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!shop) throw new NotFoundError('Barbershop', slug);
    return shop.id;
  }

  async listDay(
    barbershopId: string | null,
    date: string,
    barberId?: string,
  ): Promise<AppointmentResponse[]> {
    const shopId = this.ensureShop(barbershopId);
    const start = new Date(`${date}T00:00:00`);
    const end = new Date(`${date}T23:59:59`);
    const items = await this.prisma.appointment.findMany({
      where: {
        barbershopId: shopId,
        deletedAt: null,
        ...(barberId ? { barberId } : {}),
        startAt: { gte: start, lte: end },
      },
      include: RELATIONS,
      orderBy: { startAt: 'asc' },
    });
    return items.map(AppointmentMapper.toResponse);
  }

  async listByClient(
    barbershopId: string | null,
    clientId: string,
  ): Promise<AppointmentResponse[]> {
    const shopId = this.ensureShop(barbershopId);
    const items = await this.prisma.appointment.findMany({
      where: { barbershopId: shopId, clientId, deletedAt: null },
      include: RELATIONS,
      orderBy: { startAt: 'desc' },
      take: 50,
    });
    return items.map(AppointmentMapper.toResponse);
  }

  async byId(barbershopId: string | null, id: string): Promise<AppointmentResponse> {
    const shopId = this.ensureShop(barbershopId);
    const appointment = await this.prisma.appointment.findFirst({
      where: { id, barbershopId: shopId, deletedAt: null },
      include: RELATIONS,
    });
    if (!appointment) throw new NotFoundError('Appointment', id);
    return AppointmentMapper.toResponse(appointment);
  }

  async create(
    barbershopId: string | null,
    createdByUserId: string | null,
    dto: CreateAppointmentDto,
  ): Promise<AppointmentResponse> {
    const shopId = this.ensureShop(barbershopId);

    const services = await this.prisma.service.findMany({
      where: {
        id: { in: dto.serviceIds },
        barbershopId: shopId,
        active: true,
        deletedAt: null,
      },
    });
    if (services.length !== dto.serviceIds.length) {
      throw new NotFoundError('Service (one or more)');
    }
    const totalDuration = services.reduce((sum, s) => sum + s.durationMin, 0);
    const totalPrice = services.reduce((sum, s) => sum + Number(s.price), 0);

    const startAt = new Date(dto.startAt);
    const endAt = new Date(startAt.getTime() + totalDuration * 60000);
    TimeRange.create(startAt, endAt);

    const overlap = await this.prisma.appointment.findFirst({
      where: {
        barberId: dto.barberId,
        deletedAt: null,
        status: { in: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'] },
        OR: [
          { startAt: { lt: endAt }, endAt: { gt: startAt } },
        ],
      },
    });
    if (overlap) throw new ConflictError('Barbeiro ja possui agendamento nesse horario');

    let clientId = dto.clientId;
    if (!clientId) {
      if (!dto.clientPhone || !dto.clientName) {
        throw new BusinessRuleError('Informe clientId ou dados do cliente (nome + telefone)');
      }
      const phone = Phone.create(dto.clientPhone).value;
      const client = await this.prisma.client.upsert({
        where: { barbershopId_phone: { barbershopId: shopId, phone } },
        update: { name: dto.clientName, email: dto.clientEmail },
        create: {
          barbershopId: shopId,
          name: dto.clientName,
          email: dto.clientEmail,
          phone,
        },
      });
      clientId = client.id;
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        barbershopId: shopId,
        barberId: dto.barberId,
        clientId,
        createdById: createdByUserId,
        startAt,
        endAt,
        totalPrice,
        totalDuration,
        notes: dto.notes,
        services: {
          create: services.map((s, i) => ({
            serviceId: s.id,
            price: s.price,
            durationMin: s.durationMin,
            order: i,
          })),
        },
      },
      include: RELATIONS,
    });

    return AppointmentMapper.toResponse(appointment);
  }

  async update(
    barbershopId: string | null,
    id: string,
    dto: UpdateAppointmentDto,
  ): Promise<AppointmentResponse> {
    const shopId = this.ensureShop(barbershopId);
    const existing = await this.byId(shopId, id);
    if (['COMPLETED', 'CANCELLED'].includes(existing.status)) {
      throw new BusinessRuleError('Agendamento ja finalizado nao pode ser alterado');
    }
    const data: Record<string, unknown> = {};
    if (dto.startAt) data.startAt = new Date(dto.startAt);
    if (dto.notes !== undefined) data.notes = dto.notes;
    await this.prisma.appointment.update({ where: { id }, data });
    return this.byId(shopId, id);
  }

  async confirm(barbershopId: string | null, id: string): Promise<AppointmentResponse> {
    return this.transition(barbershopId, id, 'CONFIRMED', { confirmedAt: new Date() });
  }

  async start(barbershopId: string | null, id: string): Promise<AppointmentResponse> {
    return this.transition(barbershopId, id, 'IN_PROGRESS');
  }

  async complete(barbershopId: string | null, id: string): Promise<AppointmentResponse> {
    return this.transition(barbershopId, id, 'COMPLETED', { completedAt: new Date() });
  }

  async cancel(
    barbershopId: string | null,
    id: string,
    dto: CancelAppointmentDto,
  ): Promise<AppointmentResponse> {
    const shopId = this.ensureShop(barbershopId);
    const current = await this.byId(shopId, id);
    if (current.status === 'COMPLETED') {
      throw new BusinessRuleError('Agendamento concluido nao pode ser cancelado');
    }
    await this.prisma.appointment.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: dto.reason,
      },
    });
    return this.byId(shopId, id);
  }

  async markNoShow(barbershopId: string | null, id: string): Promise<AppointmentResponse> {
    return this.transition(barbershopId, id, 'NO_SHOW');
  }

  private async transition(
    barbershopId: string | null,
    id: string,
    status: AppointmentStatus,
    extra: Record<string, unknown> = {},
  ): Promise<AppointmentResponse> {
    const shopId = this.ensureShop(barbershopId);
    await this.byId(shopId, id);
    await this.prisma.appointment.update({ where: { id }, data: { status, ...extra } });
    return this.byId(shopId, id);
  }
}
