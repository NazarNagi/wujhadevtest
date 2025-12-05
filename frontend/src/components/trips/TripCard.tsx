'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, MapPin, Clock, Users, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDuration } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { useAddToWishlist, useRemoveFromWishlist } from '@/hooks/api/useTrips';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Rating } from '../ui/Rating';
import type { Trip } from '@/types';

interface TripCardProps {
  trip: Trip;
  isWishlisted?: boolean;
  variant?: 'default' | 'compact' | 'horizontal';
  className?: string;
}

export function TripCard({
  trip,
  isWishlisted = false,
  variant = 'default',
  className,
}: TripCardProps) {
  const { isAuthenticated, user } = useAuthStore();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    
    if (isWishlisted) {
      removeFromWishlist.mutate(trip.id);
    } else {
      addToWishlist.mutate(trip.id);
    }
  };

  const canWishlist = isAuthenticated && user?.role === 'tourist';

  if (variant === 'horizontal') {
    return (
      <Card hover className={cn('flex overflow-hidden', className)}>
        <div className="relative w-48 flex-shrink-0">
          <Image
            src={trip.images[0] || '/images/placeholder-trip.jpg'}
            alt={trip.title}
            fill
            className="object-cover"
          />
          {trip.isFeatured && (
            <Badge className="absolute top-2 left-2" variant="secondary">
              Featured
            </Badge>
          )}
        </div>
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {trip.destination}
              </p>
              <Link href={`/trips/${trip.id}`}>
                <h3 className="mt-1 font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-1">
                  {trip.title}
                </h3>
              </Link>
            </div>
            {canWishlist && (
              <button
                onClick={handleWishlistToggle}
                className={cn(
                  'p-2 rounded-full transition-colors',
                  isWishlisted
                    ? 'text-red-500 hover:bg-red-50'
                    : 'text-gray-400 hover:bg-gray-100'
                )}
              >
                <Heart className={cn('h-5 w-5', isWishlisted && 'fill-current')} />
              </button>
            )}
          </div>
          <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {formatDuration(trip.durationHours, trip.durationDays)}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              Max {trip.maxParticipants}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <Rating value={trip.rating} reviewCount={trip.reviewCount} size="sm" />
            <p className="text-lg font-bold text-primary-600">
              {formatCurrency(trip.price, trip.currency)}
              <span className="text-sm font-normal text-gray-500">/person</span>
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card hover className={cn('overflow-hidden group', className)}>
      {/* Image */}
      <div className="relative aspect-[4/3]">
        <Image
          src={trip.images[0] || '/images/placeholder-trip.jpg'}
          alt={trip.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {trip.isFeatured && (
            <Badge variant="secondary">Featured</Badge>
          )}
          {trip.status === 'DRAFT' && (
            <Badge variant="warning">Draft</Badge>
          )}
        </div>

        {/* Wishlist Button */}
        {canWishlist && (
          <button
            onClick={handleWishlistToggle}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm transition-all',
              isWishlisted
                ? 'text-red-500'
                : 'text-gray-600 hover:text-red-500'
            )}
          >
            <Heart className={cn('h-5 w-5', isWishlisted && 'fill-current')} />
          </button>
        )}

        {/* Price Tag */}
        <div className="absolute bottom-3 right-3 bg-white rounded-lg px-3 py-1.5 shadow-md">
          <p className="text-lg font-bold text-primary-600">
            {formatCurrency(trip.price, trip.currency)}
          </p>
        </div>

        {/* Location */}
        <div className="absolute bottom-3 left-3 text-white">
          <p className="text-sm font-medium flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {trip.destination}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <Link href={`/trips/${trip.id}`}>
          <h3 className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-2">
            {trip.title}
          </h3>
        </Link>

        {/* Meta Info */}
        <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {formatDuration(trip.durationHours, trip.durationDays)}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {trip.currentParticipants}/{trip.maxParticipants}
          </span>
        </div>

        {/* Rating */}
        {trip.reviewCount > 0 && (
          <div className="mt-3">
            <Rating value={trip.rating} reviewCount={trip.reviewCount} size="sm" />
          </div>
        )}

        {/* Categories */}
        {variant === 'default' && trip.categories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {trip.categories.slice(0, 3).map((category) => (
              <Badge key={category} variant="outline" className="text-xs">
                {category}
              </Badge>
            ))}
            {trip.categories.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{trip.categories.length - 3}
              </Badge>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

// Skeleton loader for trip card
export function TripCardSkeleton() {
  return (
    <Card className="overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-200 rounded w-1/3" />
      </div>
    </Card>
  );
}

