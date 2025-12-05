/**
 * Reviews API Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Review, CreateReviewInput, PaginatedResult } from '@/types';

// Query Keys
export const reviewKeys = {
  all: ['reviews'] as const,
  lists: () => [...reviewKeys.all, 'list'] as const,
  trip: (tripId: string) => [...reviewKeys.all, 'trip', tripId] as const,
  guide: (guideId: string) => [...reviewKeys.all, 'guide', guideId] as const,
  my: () => [...reviewKeys.all, 'my'] as const,
};

// Fetch reviews for a trip
export function useTripReviews(
  tripId: string,
  options: { page?: number; limit?: number } = {}
) {
  return useQuery({
    queryKey: [...reviewKeys.trip(tripId), options],
    queryFn: () =>
      apiClient.get<PaginatedResult<Review>>(`/reviews/trip/${tripId}`, options as Record<string, unknown>),
    enabled: !!tripId,
  });
}

// Fetch reviews for a guide
export function useGuideReviews(
  guideId: string,
  options: { page?: number; limit?: number } = {}
) {
  return useQuery({
    queryKey: [...reviewKeys.guide(guideId), options],
    queryFn: () =>
      apiClient.get<PaginatedResult<Review>>(`/reviews/guide/${guideId}`, options as Record<string, unknown>),
    enabled: !!guideId,
  });
}

// Fetch my reviews (Tourist)
export function useMyReviews() {
  return useQuery({
    queryKey: reviewKeys.my(),
    queryFn: () => apiClient.get<Review[]>('/tourist/reviews'),
  });
}

// Create review (Tourist)
export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReviewInput) =>
      apiClient.post<Review>('/tourist/reviews', data),
    onSuccess: (_, variables) => {
      if (variables.tripId) {
        queryClient.invalidateQueries({ queryKey: reviewKeys.trip(variables.tripId) });
      }
      if (variables.guideId) {
        queryClient.invalidateQueries({ queryKey: reviewKeys.guide(variables.guideId) });
      }
      queryClient.invalidateQueries({ queryKey: reviewKeys.my() });
    },
  });
}

// Update review (Tourist)
export function useUpdateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateReviewInput>;
    }) => apiClient.put<Review>(`/tourist/reviews/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

// Delete review (Tourist)
export function useDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/tourist/reviews/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

// Respond to review (Guide)
export function useRespondToReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reviewId, comment }: { reviewId: string; comment: string }) =>
      apiClient.post(`/guide/reviews/${reviewId}/respond`, { comment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

// Report review
export function useReportReview() {
  return useMutation({
    mutationFn: ({ reviewId, reason }: { reviewId: string; reason: string }) =>
      apiClient.post(`/reviews/${reviewId}/report`, { reason }),
  });
}

// Admin: Fetch reported reviews
export function useReportedReviews() {
  return useQuery({
    queryKey: ['admin', 'reviews', 'reported'],
    queryFn: () => apiClient.get<Review[]>('/admin/reviews/reported'),
  });
}

// Admin: Hide review
export function useHideReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/reviews/${id}/hide`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
    },
  });
}

// Admin: Restore review
export function useRestoreReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/reviews/${id}/restore`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
    },
  });
}

