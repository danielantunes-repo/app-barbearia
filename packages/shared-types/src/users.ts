import { UserRole, UserStatus, ThemePreference } from './enums';

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  theme: ThemePreference;
  avatarUrl: string | null;
  barbershopId: string | null;
  barbershopSlug: string | null;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  avatarUrl?: string;
  theme?: ThemePreference;
}

export interface UpdatePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
