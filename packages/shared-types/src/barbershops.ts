import { WeekDay } from './enums';

export interface BarbershopResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  email: string | null;
  phone: string | null;
  cnpj: string | null;
  addressLine: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  timezone: string;
  currency: string;
  active: boolean;
  businessHours: BusinessHourResponse[];
  createdAt: string;
}

export interface BusinessHourResponse {
  weekday: WeekDay;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface UpdateBarbershopRequest {
  name?: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  email?: string;
  phone?: string;
  cnpj?: string;
  addressLine?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface UpdateBusinessHoursRequest {
  hours: BusinessHourResponse[];
}
