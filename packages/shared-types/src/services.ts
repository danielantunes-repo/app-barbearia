import { ServiceCategory } from './enums';

export interface ServiceResponse {
  id: string;
  name: string;
  description: string | null;
  type: ServiceCategory;
  price: number;
  durationMin: number;
  imageUrl: string | null;
  active: boolean;
  order: number;
  categoryId: string | null;
  categoryName: string | null;
  createdAt: string;
}

export interface CreateServiceRequest {
  name: string;
  description?: string;
  type: ServiceCategory;
  price: number;
  durationMin: number;
  imageUrl?: string;
  categoryId?: string;
}

export interface UpdateServiceRequest {
  name?: string;
  description?: string;
  type?: ServiceCategory;
  price?: number;
  durationMin?: number;
  imageUrl?: string;
  active?: boolean;
  order?: number;
  categoryId?: string | null;
}
