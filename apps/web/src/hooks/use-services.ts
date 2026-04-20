'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateServiceRequest,
  ServiceResponse,
  UpdateServiceRequest,
} from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';

export function useServices(active?: boolean) {
  return useQuery({
    queryKey: ['services', { active }],
    queryFn: async () => {
      const { data } = await apiClient.get<ServiceResponse[]>('/services', {
        params: active ? { active: 'true' } : {},
      });
      return data;
    },
  });
}

export function usePublicServices(slug: string) {
  return useQuery({
    queryKey: ['services', 'public', slug],
    queryFn: async () => {
      const { data } = await apiClient.get<ServiceResponse[]>(`/services/public/${slug}`);
      return data;
    },
    enabled: !!slug,
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateServiceRequest) => {
      const { data } = await apiClient.post<ServiceResponse>('/services', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['services'] }),
  });
}

export function useUpdateService(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateServiceRequest) => {
      const { data } = await apiClient.patch<ServiceResponse>(`/services/${id}`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['services'] }),
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/services/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['services'] }),
  });
}
