/**
 * Trip Management DTOs
 */

import { TripStatus, Currency } from '../../enums';

/**
 * Admin trip list item
 */
export interface AdminTripListItem {
  /** Trip ID */
  id: string;
  /** Trip title */
  title: string;
  /** Destination */
  destination: string;
  /** Guide ID */
  guideId: string;
  /** Guide name */
  guideName: string;
  /** Trip status */
  status: TripStatus;
  /** Price per person */
  price: number;
  /** Currency */
  currency: Currency;
  /** Is featured */
  isFeatured: boolean;
  /** Is suspended */
  isSuspended: boolean;
  /** Average rating */
  rating: number;
  /** Review count */
  reviewCount: number;
  /** Total bookings */
  totalBookings: number;
  /** Created at */
  createdAt: Date;
}

/**
 * Detailed trip information for admin view
 */
export interface AdminTripDetails extends AdminTripListItem {
  /** Trip description */
  description: string;
  /** Image URLs */
  images: string[];
  /** Duration in hours */
  durationHours: number;
  /** Duration in days (for multi-day trips) */
  durationDays?: number;
  /** Maximum participants */
  maxParticipants: number;
  /** Current participants */
  currentParticipants: number;
  /** Included services */
  includedServices: string[];
  /** Excluded services */
  excludedServices: string[];
  /** Categories */
  categories: string[];
  /** Languages */
  languages: string[];
  /** Last updated */
  updatedAt: Date;
  /** Featured information */
  featuredAt?: Date;
  featuredUntil?: Date;
  featuredBy?: string;
  /** Suspension information */
  suspendedAt?: Date;
  suspendedBy?: string;
  suspensionReason?: string;
}

/**
 * Trip statistics for admin dashboard
 */
export interface AdminTripStats {
  /** Total number of trips */
  total: number;
  /** Published trips */
  published: number;
  /** Draft trips */
  draft: number;
  /** Cancelled trips */
  cancelled: number;
  /** Suspended trips */
  suspended: number;
  /** Featured trips */
  featured: number;
  /** Total bookings across all trips */
  totalBookings: number;
  /** Average rating across all trips */
  averageRating: number;
  /** Trips created this month */
  createdThisMonth: number;
}

/**
 * Filters for trip management list
 */
export interface TripManagementFilters {
  /** Filter by trip status */
  status?: TripStatus;
  /** Filter by suspended status */
  isSuspended?: boolean;
  /** Filter by featured status */
  isFeatured?: boolean;
  /** Filter by guide ID */
  guideId?: string;
  /** Filter by destination */
  destination?: string;
  /** Filter by minimum rating */
  minRating?: number;
  /** Search term (title or destination) */
  search?: string;
  /** Sort by field */
  sortBy?: 'createdAt' | 'title' | 'price' | 'rating' | 'bookings';
  /** Sort order */
  order?: 'asc' | 'desc';
  /** Page number */
  page?: number;
  /** Items per page */
  limit?: number;
}
