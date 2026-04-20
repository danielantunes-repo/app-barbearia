export interface ClientResponse {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  birthDate: string | null;
  notes: string | null;
  loyaltyPoints: number;
  totalVisits: number;
  totalSpent: number;
  lastVisitAt: string | null;
  tags: string[];
  createdAt: string;
}

export interface CreateClientRequest {
  name: string;
  email?: string;
  phone: string;
  birthDate?: string;
  notes?: string;
  tags?: string[];
}

export interface UpdateClientRequest {
  name?: string;
  email?: string;
  phone?: string;
  birthDate?: string;
  notes?: string;
  tags?: string[];
}
