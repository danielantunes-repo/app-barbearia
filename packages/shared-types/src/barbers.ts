import { WeekDay } from './enums';

export interface BarberResponse {
  id: string;
  userId: string;
  displayName: string;
  bio: string | null;
  specialties: string[];
  commissionRate: number;
  active: boolean;
  rating: number;
  totalRatings: number;
  avatarUrl: string | null;
  email: string;
  phone: string | null;
  schedules: BarberScheduleResponse[];
  services: BarberServiceResponse[];
  createdAt: string;
}

export interface BarberScheduleResponse {
  weekday: WeekDay;
  startTime: string;
  endTime: string;
  isWorking: boolean;
}

export interface BarberServiceResponse {
  serviceId: string;
  serviceName: string;
  customPrice: number | null;
  customDuration: number | null;
}

export interface CreateBarberRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  displayName: string;
  bio?: string;
  specialties?: string[];
  commissionRate?: number;
  serviceIds?: string[];
}

export interface UpdateBarberRequest {
  displayName?: string;
  bio?: string;
  specialties?: string[];
  commissionRate?: number;
  active?: boolean;
  serviceIds?: string[];
}

export interface UpdateBarberScheduleRequest {
  schedules: BarberScheduleResponse[];
}
