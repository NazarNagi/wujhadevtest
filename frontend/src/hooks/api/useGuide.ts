/**
 * Guide Portal API Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type {
  Guide,
  GuideDashboard,
  GuideEarnings,
  Transaction,
  WithdrawalRequest,
  BankAccount,
  UpdateGuideProfileInput,
  WithdrawalRequestInput,
  PaginatedResult,
} from '@/types';

// Query Keys
export const guideKeys = {
  all: ['guide'] as const,
  profile: () => [...guideKeys.all, 'profile'] as const,
  dashboard: () => [...guideKeys.all, 'dashboard'] as const,
  earnings: () => [...guideKeys.all, 'earnings'] as const,
  transactions: () => [...guideKeys.all, 'transactions'] as const,
  withdrawals: () => [...guideKeys.all, 'withdrawals'] as const,
  bankAccounts: () => [...guideKeys.all, 'bank-accounts'] as const,
  public: (id: string) => ['guides', id] as const,
};

// ============================================================================
// GUIDE PROFILE
// ============================================================================

// Fetch guide profile
export function useGuideProfile() {
  return useQuery({
    queryKey: guideKeys.profile(),
    queryFn: () => apiClient.get<Guide>('/guide/profile'),
  });
}

// Update guide profile
export function useUpdateGuideProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateGuideProfileInput) =>
      apiClient.put<Guide>('/guide/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.profile() });
    },
  });
}

// Upload profile image
export function useUploadProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      return apiClient.upload<{ url: string }>('/guide/profile/image', formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.profile() });
    },
  });
}

// Upload cover image
export function useUploadCoverImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      return apiClient.upload<{ url: string }>('/guide/profile/cover', formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.profile() });
    },
  });
}

// Submit verification documents
export function useSubmitVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) =>
      apiClient.upload('/guide/verification/submit', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.profile() });
    },
  });
}

// ============================================================================
// GUIDE DASHBOARD
// ============================================================================

// Fetch dashboard data
export function useGuideDashboard() {
  return useQuery({
    queryKey: guideKeys.dashboard(),
    queryFn: () => apiClient.get<GuideDashboard>('/guide/dashboard'),
    staleTime: 60 * 1000, // 1 minute
  });
}

// ============================================================================
// EARNINGS & TRANSACTIONS
// ============================================================================

// Fetch earnings summary
export function useGuideEarnings() {
  return useQuery({
    queryKey: guideKeys.earnings(),
    queryFn: () => apiClient.get<GuideEarnings>('/guide/earnings'),
  });
}

// Fetch transactions
export function useGuideTransactions(
  filters: { page?: number; limit?: number } = {}
) {
  return useQuery({
    queryKey: [...guideKeys.transactions(), filters],
    queryFn: () =>
      apiClient.get<PaginatedResult<Transaction>>(
        '/guide/transactions',
        filters as Record<string, unknown>
      ),
  });
}

// ============================================================================
// WITHDRAWALS
// ============================================================================

// Fetch withdrawal requests
export function useWithdrawalRequests() {
  return useQuery({
    queryKey: guideKeys.withdrawals(),
    queryFn: () => apiClient.get<WithdrawalRequest[]>('/guide/withdrawals'),
  });
}

// Create withdrawal request
export function useRequestWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: WithdrawalRequestInput) =>
      apiClient.post<WithdrawalRequest>('/guide/withdrawals', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.withdrawals() });
      queryClient.invalidateQueries({ queryKey: guideKeys.earnings() });
    },
  });
}

// Cancel withdrawal request
export function useCancelWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`/guide/withdrawals/${id}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.withdrawals() });
      queryClient.invalidateQueries({ queryKey: guideKeys.earnings() });
    },
  });
}

// ============================================================================
// BANK ACCOUNTS
// ============================================================================

// Fetch bank accounts
export function useBankAccounts() {
  return useQuery({
    queryKey: guideKeys.bankAccounts(),
    queryFn: () => apiClient.get<BankAccount[]>('/guide/bank-accounts'),
  });
}

// Add bank account
export function useAddBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      iban: string;
      bankName: string;
      accountHolderName: string;
      isDefault?: boolean;
    }) => apiClient.post<BankAccount>('/guide/bank-accounts', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.bankAccounts() });
    },
  });
}

// Set default bank account
export function useSetDefaultBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`/guide/bank-accounts/${id}/default`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.bankAccounts() });
    },
  });
}

// Delete bank account
export function useDeleteBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete(`/guide/bank-accounts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guideKeys.bankAccounts() });
    },
  });
}

// ============================================================================
// PUBLIC GUIDE DATA
// ============================================================================

// Fetch public guide profile
export function usePublicGuide(id: string) {
  return useQuery({
    queryKey: guideKeys.public(id),
    queryFn: () => apiClient.get<Guide>(`/guides/${id}`),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch featured guides
export function useFeaturedGuides() {
  return useQuery({
    queryKey: ['guides', 'featured'],
    queryFn: () => apiClient.get<Guide[]>('/guides/featured'),
    staleTime: 5 * 60 * 1000,
  });
}

