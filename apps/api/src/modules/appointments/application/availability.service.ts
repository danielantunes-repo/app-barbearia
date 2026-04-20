import { Injectable } from '@nestjs/common';
import { ForbiddenError, NotFoundError, TimeRange } from '@dap-barber/domain';
import type { AvailableSlot, WeekDay } from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';

const SLOT_STEP_MIN = 15;
const WEEKDAYS: WeekDay[] = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

function parseTime(dateStr: string, timeStr: string): Date {
  const [hh, mm] = timeStr.split(':').map(Number);
  const d = new Date(`${dateStr}T00:00:00`);
  d.setHours(hh, mm, 0, 0);
  return d;
}

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async availableSlotsBySlug(
    slug: string,
    params: { barberId?: string; serviceIds: string[]; date: string },
  ): Promise<AvailableSlot[]> {
    const shop = await this.prisma.barbershop.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!shop) throw new NotFoundError('Barbershop', slug);
    return this.availableSlots(shop.id, params);
  }

  async availableSlots(
    barbershopId: string | null,
    params: { barberId?: string; serviceIds: string[]; date: string },
  ): Promise<AvailableSlot[]> {
    if (!barbershopId) throw new ForbiddenError('No barbershop in context');

    const services = await this.prisma.service.findMany({
      where: {
        id: { in: params.serviceIds },
        barbershopId,
        active: true,
        deletedAt: null,
      },
    });
    if (services.length !== params.serviceIds.length) {
      throw new NotFoundError('Service (one or more)');
    }
    const totalDuration = services.reduce((sum, s) => sum + s.durationMin, 0);

    const weekday = WEEKDAYS[new Date(`${params.date}T00:00:00`).getDay()];

    const barbers = await this.prisma.barber.findMany({
      where: {
        barbershopId,
        active: true,
        deletedAt: null,
        ...(params.barberId ? { id: params.barberId } : {}),
        services: { some: { serviceId: { in: params.serviceIds } } },
      },
      include: {
        schedules: { where: { weekday, isWorking: true } },
        appointments: {
          where: {
            startAt: {
              gte: new Date(`${params.date}T00:00:00`),
              lt: new Date(`${params.date}T23:59:59`),
            },
            status: { in: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'] },
            deletedAt: null,
          },
        },
      },
    });

    const slots: AvailableSlot[] = [];
    for (const barber of barbers) {
      if (!barber.schedules.length) continue;
      const { startTime, endTime } = barber.schedules[0];
      const workStart = parseTime(params.date, startTime);
      const workEnd = parseTime(params.date, endTime);

      const existing = barber.appointments
        .map((a) => TimeRange.create(a.startAt, a.endAt))
        .sort((a, b) => a.start.getTime() - b.start.getTime());

      for (
        let t = new Date(workStart);
        t.getTime() + totalDuration * 60000 <= workEnd.getTime();
        t = new Date(t.getTime() + SLOT_STEP_MIN * 60000)
      ) {
        const candidate = TimeRange.create(new Date(t), new Date(t.getTime() + totalDuration * 60000));
        const conflict = existing.some((e) => e.overlaps(candidate));
        if (!conflict && candidate.start.getTime() > Date.now()) {
          slots.push({
            start: candidate.start.toISOString(),
            end: candidate.end.toISOString(),
            barberId: barber.id,
            barberName: barber.displayName,
          });
        }
      }
    }

    return slots.sort((a, b) => a.start.localeCompare(b.start));
  }
}
