/**
 * Authentication API Hooks
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';
import type {
  User,
  AuthResponse,
  LoginInput,
  TouristRegisterInput,
  GuideRegisterInput,
} from '@/types';

// Query Keys
export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

// Get current user
export function useCurrentUser() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: () => apiClient.get<User>('/auth/me'),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });
}

// Tourist login
export function useTouristLogin() {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (data: LoginInput) =>
      apiClient.post<AuthResponse>('/auth/tourist/login', data),
    onSuccess: (data) => {
      localStorage.setItem('wujha_token', data.token);
      setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

// Guide login
export function useGuideLogin() {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (data: LoginInput) =>
      apiClient.post<AuthResponse>('/auth/guide/login', data),
    onSuccess: (data) => {
      localStorage.setItem('wujha_token', data.token);
      setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

// Admin login
export function useAdminLogin() {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (data: LoginInput) =>
      apiClient.post<AuthResponse>('/auth/admin/login', data),
    onSuccess: (data) => {
      localStorage.setItem('wujha_token', data.token);
      setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

// Tourist registration
export function useTouristRegister() {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (data: TouristRegisterInput) =>
      apiClient.post<AuthResponse>('/auth/tourist/register', data),
    onSuccess: (data) => {
      localStorage.setItem('wujha_token', data.token);
      setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

// Guide registration
export function useGuideRegister() {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (data: GuideRegisterInput) =>
      apiClient.post<AuthResponse>('/auth/guide/register', data),
    onSuccess: (data) => {
      localStorage.setItem('wujha_token', data.token);
      setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

// Logout
export function useLogout() {
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();

  return useMutation({
    mutationFn: async () => {
      try {
        await apiClient.post('/auth/logout');
      } catch {
        // Ignore logout errors
      }
    },
    onSettled: () => {
      localStorage.removeItem('wujha_token');
      logout();
      queryClient.clear();
    },
  });
}

// Password reset request
export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) =>
      apiClient.post('/auth/password-reset/request', { email }),
  });
}

// Password reset
export function useResetPassword() {
  return useMutation({
    mutationFn: (data: { token: string; password: string }) =>
      apiClient.post('/auth/password-reset/confirm', data),
  });
}

// Email verification
export function useVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) =>
      apiClient.post('/auth/verify-email', { token }),
  });
}

// Resend verification email
export function useResendVerification() {
  return useMutation({
    mutationFn: () => apiClient.post('/auth/resend-verification'),
  });
}

