'use client';

import { useQuery } from '@tanstack/react-query';
import type { DashboardStats, RevenueReport } from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['reports', 'dashboard'],
    queryFn: async () => {
      const { data } = await apiClient.get<DashboardStats>('/reports/dashboard');
      return data;
    },
  });
}

export function useRevenueReport(startDate: string, endDate: string, barberId?: string) {
  return useQuery({
    queryKey: ['reports', 'revenue', startDate, endDate, barberId],
    queryFn: async () => {
      const { data } = await apiClient.get<RevenueReport>('/reports/revenue', {
        params: { startDate, endDate, ...(barberId ? { barberId } : {}) },
      });
      return data;
    },
    enabled: !!startDate && !!endDate,
  });
}
