/**
 * Bookings API Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type {
  Booking,
  BookingDetails,
  CreateBookingInput,
  BookingFilters,
  PaginatedResult,
  Ticket,
  Invoice,
} from '@/types';

// Query Keys
export const bookingKeys = {
  all: ['bookings'] as const,
  lists: () => [...bookingKeys.all, 'list'] as const,
  list: (filters: BookingFilters) => [...bookingKeys.lists(), filters] as const,
  details: () => [...bookingKeys.all, 'detail'] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
  byReference: (ref: string) => [...bookingKeys.all, 'reference', ref] as const,
  ticket: (bookingId: string) => [...bookingKeys.all, 'ticket', bookingId] as const,
  invoice: (bookingId: string) => [...bookingKeys.all, 'invoice', bookingId] as const,
};

// ============================================================================
// TOURIST BOOKING HOOKS
// ============================================================================

// Fetch tourist bookings
export function useTouristBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: ['tourist', ...bookingKeys.list(filters)],
    queryFn: () =>
      apiClient.get<PaginatedResult<Booking>>('/tourist/bookings', filters as Record<string, unknown>),
  });
}

// Fetch single booking
export function useBooking(id: string) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: () => apiClient.get<BookingDetails>(`/bookings/${id}`),
    enabled: !!id,
  });
}

// Fetch booking by reference (for guest lookup)
export function useBookingByReference(reference: string) {
  return useQuery({
    queryKey: bookingKeys.byReference(reference),
    queryFn: () =>
      apiClient.get<BookingDetails>(`/bookings/reference/${reference}`),
    enabled: !!reference && reference.length > 5,
    retry: false,
  });
}

// Create booking
export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBookingInput) =>
      apiClient.post<Booking>('/bookings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
  });
}

// Create guest booking
export function useCreateGuestBooking() {
  return useMutation({
    mutationFn: (data: CreateBookingInput & { guestInfo: { firstName: string; lastName: string; email: string; phone: string } }) =>
      apiClient.post<Booking>('/bookings/guest', data),
  });
}

// Cancel booking
export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      apiClient.post(`/bookings/${id}/cancel`, { reason }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
  });
}

// Get ticket for booking
export function useBookingTicket(bookingId: string) {
  return useQuery({
    queryKey: bookingKeys.ticket(bookingId),
    queryFn: () => apiClient.get<Ticket>(`/bookings/${bookingId}/ticket`),
    enabled: !!bookingId,
  });
}

// Get invoice for booking
export function useBookingInvoice(bookingId: string) {
  return useQuery({
    queryKey: bookingKeys.invoice(bookingId),
    queryFn: () => apiClient.get<Invoice>(`/bookings/${bookingId}/invoice`),
    enabled: !!bookingId,
  });
}

// ============================================================================
// GUIDE BOOKING HOOKS
// ============================================================================

// Fetch guide bookings
export function useGuideBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: ['guide', ...bookingKeys.list(filters)],
    queryFn: () =>
      apiClient.get<PaginatedResult<Booking>>('/guide/bookings', filters as Record<string, unknown>),
  });
}

// Confirm booking (Guide)
export function useConfirmBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/guide/bookings/${id}/confirm`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['guide', 'bookings'] });
    },
  });
}

// Reject booking (Guide)
export function useRejectBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.post(`/guide/bookings/${id}/reject`, { reason }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['guide', 'bookings'] });
    },
  });
}

// Mark booking complete (Guide)
export function useCompleteBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`/guide/bookings/${id}/complete`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['guide', 'bookings'] });
    },
  });
}

// ============================================================================
// ADMIN BOOKING HOOKS
// ============================================================================

// Fetch all bookings (Admin)
export function useAdminBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: ['admin', ...bookingKeys.list(filters)],
    queryFn: () =>
      apiClient.get<PaginatedResult<Booking>>('/admin/bookings', filters as Record<string, unknown>),
  });
}

// Force cancel booking (Admin)
export function useAdminCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.post(`/admin/bookings/${id}/cancel`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
    },
  });
}

// Issue refund (Admin)
export function useIssueRefund() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, amount }: { bookingId: string; amount?: number }) =>
      apiClient.post(`/admin/bookings/${bookingId}/refund`, { amount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
    },
  });
}

