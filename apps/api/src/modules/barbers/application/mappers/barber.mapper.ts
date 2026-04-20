import type { Barber, BarberSchedule, BarberService, Service, User } from '@dap-barber/database';
import type { BarberResponse, BarberServiceResponse, BarberScheduleResponse, WeekDay } from '@dap-barber/shared-types';

type BarberWithRelations = Barber & {
  user: User;
  schedules?: BarberSchedule[];
  services?: (BarberService & { service: Service })[];
};

export class BarberMapper {
  static toResponse(barber: BarberWithRelations): BarberResponse {
    return {
      id: barber.id,
      userId: barber.userId,
      displayName: barber.displayName,
      bio: barber.bio,
      specialties: barber.specialties,
      commissionRate: Number(barber.commissionRate),
      active: barber.active,
      rating: Number(barber.rating),
      totalRatings: barber.totalRatings,
      avatarUrl: barber.user.avatarUrl,
      email: barber.user.email,
      phone: barber.user.phone,
      schedules: (barber.schedules ?? []).map<BarberScheduleResponse>((s) => ({
        weekday: s.weekday as WeekDay,
        startTime: s.startTime,
        endTime: s.endTime,
        isWorking: s.isWorking,
      })),
      services: (barber.services ?? []).map<BarberServiceResponse>((bs) => ({
        serviceId: bs.serviceId,
        serviceName: bs.service.name,
        customPrice: bs.customPrice ? Number(bs.customPrice) : null,
        customDuration: bs.customDuration,
      })),
      createdAt: barber.createdAt.toISOString(),
    };
  }
}
