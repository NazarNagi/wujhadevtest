'use client';

import Link from 'next/link';
import { Heart, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TripCard } from '@/components/trips/TripCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Empty';
import { PageSpinner } from '@/components/ui/Spinner';
import { useRemoveFromWishlist } from '@/hooks/api/useTrips';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Trip } from '@/types';

export default function TouristWishlistPage() {
  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['tourist', 'wishlist'],
    queryFn: () => apiClient.get<Trip[]>('/tourist/wishlist'),
  });

  const removeFromWishlist = useRemoveFromWishlist();

  const handleRemove = async (tripId: string) => {
    await removeFromWishlist.mutateAsync(tripId);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
            <p className="mt-1 text-gray-500">
              Trips you've saved for later
            </p>
          </div>
          <Link href="/trips">
            <Button variant="outline">Browse More Trips</Button>
          </Link>
        </div>

        {/* Wishlist Grid */}
        {isLoading ? (
          <PageSpinner />
        ) : !wishlist || wishlist.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Start exploring and save trips you love to your wishlist."
            action={{
              label: 'Explore Trips',
              onClick: () => (window.location.href = '/trips'),
            }}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((trip) => (
              <div key={trip.id} className="relative">
                <TripCard trip={trip} isWishlisted />
                <button
                  onClick={() => handleRemove(trip.id)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white shadow-md text-red-500 hover:bg-red-50 z-10"
                  title="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

