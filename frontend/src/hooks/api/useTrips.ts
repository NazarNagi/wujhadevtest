/**
 * Trips API Hooks
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type {
  Trip,
  TripDetails,
  CreateTripInput,
  TripSearchFilters,
  PaginatedResult,
} from '@/types';

// Query Keys
export const tripKeys = {
  all: ['trips'] as const,
  lists: () => [...tripKeys.all, 'list'] as const,
  list: (filters: TripSearchFilters) => [...tripKeys.lists(), filters] as const,
  details: () => [...tripKeys.all, 'detail'] as const,
  detail: (id: string) => [...tripKeys.details(), id] as const,
  featured: () => [...tripKeys.all, 'featured'] as const,
  guide: (guideId: string) => [...tripKeys.all, 'guide', guideId] as const,
  destinations: () => [...tripKeys.all, 'destinations'] as const,
};

// Fetch trips with filters
export function useTrips(filters: TripSearchFilters = {}) {
  return useQuery({
    queryKey: tripKeys.list(filters),
    queryFn: () =>
      apiClient.get<PaginatedResult<Trip>>('/trips', filters as Record<string, unknown>),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Fetch trips with infinite scroll
export function useInfiniteTrips(filters: Omit<TripSearchFilters, 'page'> = {}) {
  return useInfiniteQuery({
    queryKey: tripKeys.list(filters),
    queryFn: ({ pageParam = 1 }) =>
      apiClient.get<PaginatedResult<Trip>>('/trips', {
        ...filters,
        page: pageParam,
      } as Record<string, unknown>),
    getNextPageParam: (lastPage) => {
      if (lastPage.page < lastPage.totalPages) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
}

// Fetch single trip details
export function useTrip(id: string) {
  return useQuery({
    queryKey: tripKeys.detail(id),
    queryFn: () => apiClient.get<TripDetails>(`/trips/${id}`),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch featured trips
export function useFeaturedTrips() {
  return useQuery({
    queryKey: tripKeys.featured(),
    queryFn: () => apiClient.get<Trip[]>('/trips/featured'),
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch trips by guide
export function useGuideTrips(guideId: string) {
  return useQuery({
    queryKey: tripKeys.guide(guideId),
    queryFn: () => apiClient.get<Trip[]>(`/guides/${guideId}/trips`),
    enabled: !!guideId,
  });
}

// Fetch available destinations
export function useDestinations() {
  return useQuery({
    queryKey: tripKeys.destinations(),
    queryFn: () => apiClient.get<string[]>('/trips/destinations'),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

// Create trip (Guide)
export function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTripInput) =>
      apiClient.post<Trip>('/guide/trips', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
  });
}

// Update trip (Guide)
export function useUpdateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateTripInput> }) =>
      apiClient.put<Trip>(`/guide/trips/${id}`, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
  });
}

// Publish trip (Guide)
export function usePublishTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post<Trip>(`/guide/trips/${id}/publish`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
  });
}

// Unpublish trip (Guide)
export function useUnpublishTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post<Trip>(`/guide/trips/${id}/unpublish`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
  });
}

// Delete trip (Guide)
export function useDeleteTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/guide/trips/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
  });
}

// Add trip to wishlist (Tourist)
export function useAddToWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tripId: string) =>
      apiClient.post(`/tourist/wishlist/${tripId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist', 'wishlist'] });
    },
  });
}

// Remove trip from wishlist (Tourist)
export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tripId: string) =>
      apiClient.delete(`/tourist/wishlist/${tripId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist', 'wishlist'] });
    },
  });
}

