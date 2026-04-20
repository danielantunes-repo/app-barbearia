import { Injectable } from '@nestjs/common';
import { ForbiddenError } from '@dap-barber/domain';
import type {
  DashboardStats,
  NextAppointmentItem,
  RevenueReport,
} from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private ensureShop(id: string | null): string {
    if (!id) throw new ForbiddenError('No barbershop in context');
    return id;
  }

  async dashboard(barbershopId: string | null): Promise<DashboardStats> {
    const shopId = this.ensureShop(barbershopId);
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayPaid, weekPaid, monthPaid, todayAppts, totalClients, nextAppts, weekAppts] =
      await Promise.all([
        this.prisma.transaction.aggregate({
          _sum: { total: true },
          where: {
            barbershopId: shopId,
            status: 'PAID',
            paidAt: { gte: startOfDay, lte: endOfDay },
          },
        }),
        this.prisma.transaction.aggregate({
          _sum: { total: true },
          where: {
            barbershopId: shopId,
            status: 'PAID',
            paidAt: { gte: startOfWeek },
          },
        }),
        this.prisma.transaction.aggregate({
          _sum: { total: true },
          where: {
            barbershopId: shopId,
            status: 'PAID',
            paidAt: { gte: startOfMonth },
          },
        }),
        this.prisma.appointment.count({
          where: {
            barbershopId: shopId,
            deletedAt: null,
            startAt: { gte: startOfDay, lte: endOfDay },
          },
        }),
        this.prisma.client.count({ where: { barbershopId: shopId, deletedAt: null } }),
        this.prisma.appointment.findMany({
          where: {
            barbershopId: shopId,
            deletedAt: null,
            status: { in: ['SCHEDULED', 'CONFIRMED'] },
            startAt: { gte: now },
          },
          include: {
            barber: true,
            client: true,
            services: { include: { service: true } },
          },
          orderBy: { startAt: 'asc' },
          take: 5,
        }),
        this.prisma.appointment.findMany({
          where: {
            barbershopId: shopId,
            deletedAt: null,
            status: 'COMPLETED',
            startAt: { gte: startOfWeek },
          },
          select: { startAt: true, totalPrice: true },
        }),
      ]);

    const revenueByDay = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      const dStart = d.getTime();
      const dEnd = dStart + 24 * 60 * 60 * 1000;
      const dayAppts = weekAppts.filter(
        (a) => a.startAt.getTime() >= dStart && a.startAt.getTime() < dEnd,
      );
      return {
        date: d.toISOString().slice(0, 10),
        revenue: dayAppts.reduce((s, a) => s + Number(a.totalPrice), 0),
        appointments: dayAppts.length,
      };
    });

    const next: NextAppointmentItem[] = nextAppts.map((a) => ({
      id: a.id,
      clientName: a.client.name,
      barberName: a.barber.displayName,
      serviceNames: a.services.map((s) => s.service.name),
      startAt: a.startAt.toISOString(),
      totalPrice: Number(a.totalPrice),
    }));

    return {
      todayRevenue: Number(todayPaid._sum.total ?? 0),
      todayAppointments: todayAppts,
      weekRevenue: Number(weekPaid._sum.total ?? 0),
      monthRevenue: Number(monthPaid._sum.total ?? 0),
      totalClients,
      occupancyRate: 0,
      nextAppointments: next,
      revenueByDay,
    };
  }

  async revenue(
    barbershopId: string | null,
    startDate: string,
    endDate: string,
    barberId?: string,
  ): Promise<RevenueReport> {
    const shopId = this.ensureShop(barbershopId);
    const start = new Date(startDate);
    const end = new Date(endDate);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        barbershopId: shopId,
        status: 'PAID',
        paidAt: { gte: start, lte: end },
        ...(barberId ? { barberId } : {}),
      },
      include: {
        barber: true,
        items: { include: { service: true } },
        payments: true,
      },
    });

    const totalRevenue = transactions.reduce((s, t) => s + Number(t.total), 0);
    const totalAppointments = transactions.length;
    const averageTicket = totalAppointments ? totalRevenue / totalAppointments : 0;

    const daysMap = new Map<string, { revenue: number; appointments: number }>();
    for (const t of transactions) {
      const key = t.paidAt!.toISOString().slice(0, 10);
      const current = daysMap.get(key) ?? { revenue: 0, appointments: 0 };
      daysMap.set(key, {
        revenue: current.revenue + Number(t.total),
        appointments: current.appointments + 1,
      });
    }
    const series = Array.from(daysMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, ...v }));

    const barbersMap = new Map<string, { name: string; revenue: number; appts: number; commission: number }>();
    for (const t of transactions) {
      if (!t.barber) continue;
      const cur = barbersMap.get(t.barber.id) ?? {
        name: t.barber.displayName,
        revenue: 0,
        appts: 0,
        commission: 0,
      };
      cur.revenue += Number(t.total);
      cur.appts += 1;
      cur.commission += Number(t.commissionAmount);
      barbersMap.set(t.barber.id, cur);
    }
    const byBarber = Array.from(barbersMap.entries()).map(([id, v]) => ({
      barberId: id,
      barberName: v.name,
      revenue: v.revenue,
      appointments: v.appts,
      commission: v.commission,
    }));

    const servicesMap = new Map<string, { name: string; revenue: number; count: number }>();
    for (const t of transactions) {
      for (const item of t.items) {
        if (!item.service) continue;
        const cur = servicesMap.get(item.serviceId!) ?? {
          name: item.service.name,
          revenue: 0,
          count: 0,
        };
        cur.revenue += Number(item.total);
        cur.count += item.quantity;
        servicesMap.set(item.serviceId!, cur);
      }
    }
    const byService = Array.from(servicesMap.entries()).map(([id, v]) => ({
      serviceId: id,
      serviceName: v.name,
      revenue: v.revenue,
      count: v.count,
    }));

    const paymentMap = new Map<string, { revenue: number; count: number }>();
    for (const t of transactions) {
      for (const p of t.payments) {
        const cur = paymentMap.get(p.method) ?? { revenue: 0, count: 0 };
        cur.revenue += Number(p.amount);
        cur.count += 1;
        paymentMap.set(p.method, cur);
      }
    }
    const byPaymentMethod = Array.from(paymentMap.entries()).map(([method, v]) => ({
      method,
      revenue: v.revenue,
      count: v.count,
    }));

    return {
      totalRevenue,
      totalAppointments,
      averageTicket,
      series,
      byBarber,
      byService,
      byPaymentMethod,
    };
  }
}
