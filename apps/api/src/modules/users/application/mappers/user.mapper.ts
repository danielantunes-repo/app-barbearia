import type { User } from '@dap-barber/database';
import type { UserResponse, UserRole, UserStatus, ThemePreference } from '@dap-barber/shared-types';

type UserWithBarbershop = User & { barbershop?: { slug: string } | null };

export class UserMapper {
  static toResponse(user: UserWithBarbershop): UserResponse {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role as UserRole,
      status: user.status as UserStatus,
      theme: user.theme as ThemePreference,
      avatarUrl: user.avatarUrl,
      barbershopId: user.barbershopId,
      barbershopSlug: user.barbershop?.slug ?? null,
      emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
      lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
