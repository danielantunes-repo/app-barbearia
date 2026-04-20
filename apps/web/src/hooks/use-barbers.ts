'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  BarberResponse,
  CreateBarberRequest,
  UpdateBarberRequest,
  UpdateBarberScheduleRequest,
} from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';

export function useBarbers(active?: boolean) {
  return useQuery({
    queryKey: ['barbers', { active }],
    queryFn: async () => {
      const { data } = await apiClient.get<BarberResponse[]>('/barbers', {
        params: active ? { active: 'true' } : {},
      });
      return data;
    },
  });
}

export function usePublicBarbers(slug: string) {
  return useQuery({
    queryKey: ['barbers', 'public', slug],
    queryFn: async () => {
      const { data } = await apiClient.get<BarberResponse[]>(`/barbers/public/${slug}`);
      return data;
    },
    enabled: !!slug,
  });
}

export function useBarber(id: string) {
  return useQuery({
    queryKey: ['barbers', id],
    queryFn: async () => {
      const { data } = await apiClient.get<BarberResponse>(`/barbers/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateBarber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateBarberRequest) => {
      const { data } = await apiClient.post<BarberResponse>('/barbers', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['barbers'] }),
  });
}

export function useUpdateBarber(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateBarberRequest) => {
      const { data } = await apiClient.patch<BarberResponse>(`/barbers/${id}`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['barbers'] }),
  });
}

export function useUpdateBarberSchedules(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateBarberScheduleRequest) => {
      const { data } = await apiClient.put<BarberResponse>(`/barbers/${id}/schedules`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['barbers'] }),
  });
}

export function useDeleteBarber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/barbers/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['barbers'] }),
  });
}
