'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AddItemRequest,
  OpenTransactionRequest,
  RegisterPaymentRequest,
  TransactionResponse,
  UpdateTransactionRequest,
} from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';

export function useOpenTransactions() {
  return useQuery({
    queryKey: ['cash-register', 'open'],
    queryFn: async () => {
      const { data } = await apiClient.get<TransactionResponse[]>('/cash-register/open');
      return data;
    },
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: ['cash-register', id],
    queryFn: async () => {
      const { data } = await apiClient.get<TransactionResponse>(`/cash-register/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useOpenTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: OpenTransactionRequest) => {
      const { data } = await apiClient.post<TransactionResponse>('/cash-register', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cash-register'] }),
  });
}

export function useAddItem(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AddItemRequest) => {
      const { data } = await apiClient.post<TransactionResponse>(
        `/cash-register/${id}/items`,
        payload,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cash-register'] }),
  });
}

export function useUpdateTransaction(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateTransactionRequest) => {
      const { data } = await apiClient.patch<TransactionResponse>(`/cash-register/${id}`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cash-register'] }),
  });
}

export function useRegisterPayment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: RegisterPaymentRequest) => {
      const { data } = await apiClient.post<TransactionResponse>(
        `/cash-register/${id}/payment`,
        payload,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cash-register'] }),
  });
}
