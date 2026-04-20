'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AppointmentResponse,
  AvailabilityQuery,
  AvailableSlot,
  CreateAppointmentRequest,
} from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';

export function useAppointmentsByDay(date: string, barberId?: string) {
  return useQuery({
    queryKey: ['appointments', date, barberId],
    queryFn: async () => {
      const { data } = await apiClient.get<AppointmentResponse[]>('/appointments', {
        params: { date, ...(barberId ? { barberId } : {}) },
      });
      return data;
    },
    enabled: !!date,
  });
}

export function useAvailableSlots(query: AvailabilityQuery | null) {
  return useQuery({
    queryKey: ['appointments', 'availability', query],
    queryFn: async () => {
      const { data } = await apiClient.get<AvailableSlot[]>('/appointments/availability', {
        params: query as unknown as Record<string, string>,
      });
      return data;
    },
    enabled: !!query,
  });
}

export function usePublicAvailableSlots(slug: string, query: AvailabilityQuery | null) {
  return useQuery({
    queryKey: ['appointments', 'availability', 'public', slug, query],
    queryFn: async () => {
      const { data } = await apiClient.get<AvailableSlot[]>(
        `/appointments/availability/${slug}`,
        { params: query as unknown as Record<string, string> },
      );
      return data;
    },
    enabled: !!slug && !!query,
  });
}

export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateAppointmentRequest) => {
      const { data } = await apiClient.post<AppointmentResponse>('/appointments', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });
}

export function useCreatePublicAppointment(slug: string) {
  return useMutation({
    mutationFn: async (payload: CreateAppointmentRequest) => {
      const { data } = await apiClient.post<AppointmentResponse>(
        `/appointments/public/${slug}`,
        payload,
      );
      return data;
    },
  });
}

export function useAppointmentAction(id: string) {
  const qc = useQueryClient();
  const action = (path: string) =>
    useMutation({
      mutationFn: async () => {
        const { data } = await apiClient.patch<AppointmentResponse>(`/appointments/${id}/${path}`);
        return data;
      },
      onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
    });
  return { confirm: action('confirm'), start: action('start'), complete: action('complete') };
}

export function useCancelAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const { data } = await apiClient.patch<AppointmentResponse>(`/appointments/${id}/cancel`, {
        reason,
      });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });
}
