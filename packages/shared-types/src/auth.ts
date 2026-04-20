import type { UserResponse } from './users';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  barbershopSlug?: string;
}

export interface RegisterBarbershopRequest {
  ownerEmail: string;
  ownerPassword: string;
  ownerName: string;
  barbershopName: string;
  barbershopSlug: string;
  phone?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserResponse;
}

export interface RefreshResponse {
  accessToken: string;
}
