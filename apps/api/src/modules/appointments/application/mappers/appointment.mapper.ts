import type {
  Appointment,
  AppointmentService,
  Barber,
  Client,
  Service,
  User,
} from '@dap-barber/database';
import type {
  AppointmentResponse,
  AppointmentServiceItem,
  AppointmentStatus,
} from '@dap-barber/shared-types';

type AppointmentWithRelations = Appointment & {
  barber: Barber & { user: User };
  client: Client;
  services: (AppointmentService & { service: Service })[];
};

export class AppointmentMapper {
  static toResponse(a: AppointmentWithRelations): AppointmentResponse {
    return {
      id: a.id,
      barbershopId: a.barbershopId,
      barberId: a.barberId,
      barberName: a.barber.displayName,
      clientId: a.clientId,
      clientName: a.client.name,
      clientPhone: a.client.phone,
      startAt: a.startAt.toISOString(),
      endAt: a.endAt.toISOString(),
      status: a.status as AppointmentStatus,
      totalPrice: Number(a.totalPrice),
      totalDuration: a.totalDuration,
      notes: a.notes,
      services: a.services.map<AppointmentServiceItem>((s) => ({
        id: s.id,
        serviceId: s.serviceId,
        serviceName: s.service.name,
        price: Number(s.price),
        durationMin: s.durationMin,
      })),
      cancellationReason: a.cancellationReason,
      createdAt: a.createdAt.toISOString(),
    };
  }
}
