import type { Client } from '@dap-barber/database';
import type { ClientResponse } from '@dap-barber/shared-types';

export class ClientMapper {
  static toResponse(client: Client): ClientResponse {
    return {
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      birthDate: client.birthDate?.toISOString() ?? null,
      notes: client.notes,
      loyaltyPoints: client.loyaltyPoints,
      totalVisits: client.totalVisits,
      totalSpent: Number(client.totalSpent),
      lastVisitAt: client.lastVisitAt?.toISOString() ?? null,
      tags: client.tags,
      createdAt: client.createdAt.toISOString(),
    };
  }
}
