/**
 * Admin Portal API Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type {
  AdminDashboard,
  Guide,
  Tourist,
  Trip,
  WithdrawalRequest,
  PaginatedResult,
} from '@/types';

// Query Keys
export const adminKeys = {
  all: ['admin'] as const,
  dashboard: () => [...adminKeys.all, 'dashboard'] as const,
  tourists: () => [...adminKeys.all, 'tourists'] as const,
  guides: () => [...adminKeys.all, 'guides'] as const,
  pendingGuides: () => [...adminKeys.all, 'pending-guides'] as const,
  trips: () => [...adminKeys.all, 'trips'] as const,
  withdrawals: () => [...adminKeys.all, 'withdrawals'] as const,
  pendingWithdrawals: () => [...adminKeys.all, 'pending-withdrawals'] as const,
  auditLogs: () => [...adminKeys.all, 'audit-logs'] as const,
};

// ============================================================================
// DASHBOARD
// ============================================================================

export function useAdminDashboard() {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: () => apiClient.get<AdminDashboard>('/admin/dashboard'),
    staleTime: 60 * 1000, // 1 minute
  });
}

// ============================================================================
// TOURIST MANAGEMENT
// ============================================================================

export function useAdminTourists(filters: { page?: number; search?: string } = {}) {
  return useQuery({
    queryKey: [...adminKeys.tourists(), filters],
    queryFn: () =>
      apiClient.get<PaginatedResult<Tourist>>('/admin/tourists', filters as Record<string, unknown>),
  });
}

export function useAdminTourist(id: string) {
  return useQuery({
    queryKey: [...adminKeys.tourists(), id],
    queryFn: () => apiClient.get<Tourist>(`/admin/tourists/${id}`),
    enabled: !!id,
  });
}

export function useSuspendTourist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.post(`/admin/tourists/${id}/suspend`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.tourists() });
    },
  });
}

export function useActivateTourist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`/admin/tourists/${id}/activate`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.tourists() });
    },
  });
}

// ============================================================================
// GUIDE MANAGEMENT
// ============================================================================

export function useAdminGuides(filters: { page?: number; search?: string; status?: string } = {}) {
  return useQuery({
    queryKey: [...adminKeys.guides(), filters],
    queryFn: () =>
      apiClient.get<PaginatedResult<Guide>>('/admin/guides', filters as Record<string, unknown>),
  });
}

export function useAdminGuide(id: string) {
  return useQuery({
    queryKey: [...adminKeys.guides(), id],
    queryFn: () => apiClient.get<Guide>(`/admin/guides/${id}`),
    enabled: !!id,
  });
}

export function usePendingGuides() {
  return useQuery({
    queryKey: adminKeys.pendingGuides(),
    queryFn: async () => {
      const response = await apiClient.get<{ data: Guide[] } | Guide[]>('/admin/guides/pending');
      // Handle both paginated response { data: [...] } and direct array [...]
      return Array.isArray(response) ? response : (response?.data || []);
    },
  });
}

export function useApproveGuide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/guides/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.guides() });
      queryClient.invalidateQueries({ queryKey: adminKeys.pendingGuides() });
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() });
    },
  });
}

export function useRejectGuide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.post(`/admin/guides/${id}/reject`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.guides() });
      queryClient.invalidateQueries({ queryKey: adminKeys.pendingGuides() });
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() });
    },
  });
}

export function useSuspendGuide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.post(`/admin/guides/${id}/suspend`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.guides() });
    },
  });
}

export function useActivateGuide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/guides/${id}/activate`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.guides() });
    },
  });
}

export function useRequestGuideDocuments() {
  return useMutation({
    mutationFn: ({ id, documents }: { id: string; documents: string[] }) =>
      apiClient.post(`/admin/guides/${id}/request-documents`, { documents }),
  });
}

// ============================================================================
// TRIP MANAGEMENT
// ============================================================================

export function useAdminTrips(filters: { page?: number; status?: string } = {}) {
  return useQuery({
    queryKey: [...adminKeys.trips(), filters],
    queryFn: () =>
      apiClient.get<PaginatedResult<Trip>>('/admin/trips', filters as Record<string, unknown>),
  });
}

export function useSuspendTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.post(`/admin/trips/${id}/suspend`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.trips() });
    },
  });
}

export function useRestoreTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/trips/${id}/restore`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.trips() });
    },
  });
}

export function useFeatureTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/trips/${id}/feature`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.trips() });
    },
  });
}

export function useUnfeatureTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/trips/${id}/unfeature`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.trips() });
    },
  });
}

// ============================================================================
// WITHDRAWAL MANAGEMENT
// ============================================================================

export function usePendingWithdrawals() {
  return useQuery({
    queryKey: adminKeys.pendingWithdrawals(),
    queryFn: async () => {
      const response = await apiClient.get<{ data: WithdrawalRequest[] } | WithdrawalRequest[]>('/admin/withdrawals/pending');
      // Handle both paginated response { data: [...] } and direct array [...]
      return Array.isArray(response) ? response : (response?.data || []);
    },
  });
}

export function useAdminWithdrawals(
  filters: { page?: number; status?: string } = {}
) {
  return useQuery({
    queryKey: [...adminKeys.withdrawals(), filters],
    queryFn: () =>
      apiClient.get<PaginatedResult<WithdrawalRequest>>(
        '/admin/withdrawals',
        filters as Record<string, unknown>
      ),
  });
}

export function useApproveWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`/admin/withdrawals/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.withdrawals() });
      queryClient.invalidateQueries({ queryKey: adminKeys.pendingWithdrawals() });
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() });
    },
  });
}

export function useRejectWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.post(`/admin/withdrawals/${id}/reject`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.withdrawals() });
      queryClient.invalidateQueries({ queryKey: adminKeys.pendingWithdrawals() });
    },
  });
}

export function useMarkWithdrawalProcessing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`/admin/withdrawals/${id}/processing`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.withdrawals() });
    },
  });
}

export function useCompleteWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, transactionRef }: { id: string; transactionRef?: string }) =>
      apiClient.post(`/admin/withdrawals/${id}/complete`, { transactionRef }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.withdrawals() });
    },
  });
}

// ============================================================================
// AUDIT LOGS
// ============================================================================

export function useAuditLogs(
  filters: { page?: number; action?: string; userId?: string } = {}
) {
  return useQuery({
    queryKey: [...adminKeys.auditLogs(), filters],
    queryFn: () =>
      apiClient.get('/admin/audit-logs', filters as Record<string, unknown>),
  });
}

// ============================================================================
// ANALYTICS
// ============================================================================

export function useAnalytics(period: 'day' | 'week' | 'month' | 'year' = 'month') {
  return useQuery({
    queryKey: ['admin', 'analytics', period],
    queryFn: () => apiClient.get(`/admin/analytics?period=${period}`),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useRevenueReport(
  filters: { startDate?: string; endDate?: string } = {}
) {
  return useQuery({
    queryKey: ['admin', 'reports', 'revenue', filters],
    queryFn: () =>
      apiClient.get('/admin/reports/revenue', filters as Record<string, unknown>),
  });
}

