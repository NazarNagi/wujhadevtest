'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { TripCard, TripCardSkeleton } from '@/components/trips/TripCard';
import { TripSearchFilters } from '@/components/trips/TripSearchFilters';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Empty';
import { useTrips } from '@/hooks/api/useTrips';
import { MapPin } from 'lucide-react';
import type { TripSearchFilters as TripFilters } from '@/types';

export default function TripsPage() {
  const searchParams = useSearchParams();
  
  // Initialize filters from URL params
  const [filters, setFilters] = useState<TripFilters>({
    query: searchParams.get('query') || undefined,
    destination: searchParams.get('destination') || undefined,
    priceMin: searchParams.get('priceMin') ? Number(searchParams.get('priceMin')) : undefined,
    priceMax: searchParams.get('priceMax') ? Number(searchParams.get('priceMax')) : undefined,
    duration: searchParams.get('duration') || undefined,
    rating: searchParams.get('rating') ? Number(searchParams.get('rating')) : undefined,
    language: searchParams.get('language') || undefined,
    page: 1,
    limit: 12,
  });

  const { data, isLoading, isError, refetch } = useTrips(filters);

  const handleFiltersChange = (newFilters: TripFilters) => {
    setFilters(newFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Banner */}
      <section className="bg-primary-900 pt-24 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
            Discover Trips
          </h1>
          <p className="mt-2 text-lg text-primary-200">
            Explore {data?.total || 'hundreds of'} unique experiences across Saudi Arabia
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <TripSearchFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            className="mb-8"
          />

          {/* Results Info */}
          <div className="mb-6 flex items-center justify-between">
            <p className="text-gray-600">
              {isLoading ? (
                'Loading trips...'
              ) : (
                <>
                  Showing <span className="font-medium text-gray-900">{data?.data?.length || 0}</span> of{' '}
                  <span className="font-medium text-gray-900">{data?.total || 0}</span> trips
                </>
              )}
            </p>

            {/* Sort dropdown placeholder */}
            <select className="rounded-lg border border-gray-200 px-4 py-2 text-sm bg-white focus:ring-2 focus:ring-primary-500">
              <option>Most Popular</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Highest Rated</option>
              <option>Newest</option>
            </select>
          </div>

          {/* Error State */}
          {isError && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">Failed to load trips</p>
              <Button onClick={() => refetch()}>Try Again</Button>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <TripCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !isError && (!data?.data || data.data.length === 0) && (
            <EmptyState
              icon={MapPin}
              title="No trips found"
              description="Try adjusting your filters or search for something different."
              action={{
                label: 'Clear Filters',
                onClick: () => setFilters({ page: 1, limit: 12 }),
              }}
            />
          )}

          {/* Trip Grid */}
          {!isLoading && !isError && data?.data && data.data.length > 0 && (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data.data.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>

              {/* Pagination */}
              {data.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    disabled={filters.page === 1}
                    onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}
                  >
                    Previous
                  </Button>
                  
                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(5, data.totalPages))].map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setFilters({ ...filters, page: pageNum })}
                          className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                            filters.page === pageNum
                              ? 'bg-primary-600 text-white'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    {data.totalPages > 5 && (
                      <>
                        <span className="px-2">...</span>
                        <button
                          onClick={() => setFilters({ ...filters, page: data.totalPages })}
                          className="w-10 h-10 rounded-lg font-medium bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                        >
                          {data.totalPages}
                        </button>
                      </>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    disabled={filters.page === data.totalPages}
                    onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

