'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type {
  AuthResponse,
  LoginRequest,
  RegisterBarbershopRequest,
  RegisterRequest,
  UserResponse,
} from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth.store';

export function useLogin() {
  const router = useRouter();
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const setUser = useAuthStore((s) => s.setUser);

  return useMutation({
    mutationFn: async (payload: LoginRequest) => {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
      return data;
    },
    onSuccess: (data) => {
      setAccessToken(data.accessToken);
      setUser(data.user);
      const target = ['CLIENT'].includes(data.user.role) ? '/client/dashboard' : '/admin';
      router.push(target);
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const clear = useAuthStore((s) => s.clear);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout');
    },
    onSettled: () => {
      clear();
      queryClient.clear();
      router.push('/login');
    },
  });
}

export function useRegisterBarbershop() {
  return useMutation({
    mutationFn: async (payload: RegisterBarbershopRequest) => {
      const { data } = await apiClient.post('/auth/register/barbershop', payload);
      return data;
    },
  });
}

export function useRegisterClient() {
  return useMutation({
    mutationFn: async (payload: RegisterRequest) => {
      const { data } = await apiClient.post('/auth/register/client', payload);
      return data;
    },
  });
}

export function useMe() {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const { data } = await apiClient.get<UserResponse>('/users/me');
      return data;
    },
    enabled: !!token,
  });
}
