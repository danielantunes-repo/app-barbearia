'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  BarbershopResponse,
  UpdateBarbershopRequest,
  UpdateBusinessHoursRequest,
} from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';

export function useCurrentBarbershop() {
  return useQuery({
    queryKey: ['barbershop', 'current'],
    queryFn: async () => {
      const { data } = await apiClient.get<BarbershopResponse>('/barbershops/current');
      return data;
    },
  });
}

export function useBarbershopBySlug(slug: string) {
  return useQuery({
    queryKey: ['barbershop', 'slug', slug],
    queryFn: async () => {
      const { data } = await apiClient.get<BarbershopResponse>(`/barbershops/by-slug/${slug}`);
      return data;
    },
    enabled: !!slug,
  });
}

export function useUpdateBarbershop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateBarbershopRequest) => {
      const { data } = await apiClient.patch<BarbershopResponse>('/barbershops/current', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['barbershop'] }),
  });
}

export function useUpdateBusinessHours() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateBusinessHoursRequest) => {
      const { data } = await apiClient.put<BarbershopResponse>(
        '/barbershops/current/business-hours',
        payload,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['barbershop'] }),
  });
}
