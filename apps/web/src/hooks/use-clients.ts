'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ClientResponse,
  CreateClientRequest,
  UpdateClientRequest,
} from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';

export function useClients(search?: string) {
  return useQuery({
    queryKey: ['clients', { search }],
    queryFn: async () => {
      const { data } = await apiClient.get<ClientResponse[]>('/clients', {
        params: search ? { search } : {},
      });
      return data;
    },
  });
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ['clients', id],
    queryFn: async () => {
      const { data } = await apiClient.get<ClientResponse>(`/clients/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useClientHistory(id: string) {
  return useQuery({
    queryKey: ['clients', id, 'history'],
    queryFn: async () => {
      const { data } = await apiClient.get(`/clients/${id}/history`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateClientRequest) => {
      const { data } = await apiClient.post<ClientResponse>('/clients', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }),
  });
}

export function useUpdateClient(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateClientRequest) => {
      const { data } = await apiClient.patch<ClientResponse>(`/clients/${id}`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }),
  });
}
