import { AppointmentStatus } from './enums';

export interface AppointmentResponse {
  id: string;
  barbershopId: string;
  barberId: string;
  barberName: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  totalPrice: number;
  totalDuration: number;
  notes: string | null;
  services: AppointmentServiceItem[];
  cancellationReason: string | null;
  createdAt: string;
}

export interface AppointmentServiceItem {
  id: string;
  serviceId: string;
  serviceName: string;
  price: number;
  durationMin: number;
}

export interface CreateAppointmentRequest {
  barberId: string;
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  serviceIds: string[];
  startAt: string;
  notes?: string;
}

export interface UpdateAppointmentRequest {
  startAt?: string;
  serviceIds?: string[];
  notes?: string;
}

export interface CancelAppointmentRequest {
  reason?: string;
}

export interface AvailableSlot {
  start: string;
  end: string;
  barberId: string;
  barberName: string;
}

export interface AvailabilityQuery {
  barberId?: string;
  serviceIds: string[];
  date: string;
}
