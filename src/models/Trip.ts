import { TripStatus, Currency } from '../types/enums';

/**
 * Trip entity
 */
export interface Trip {
  /** Unique identifier */
  id: string;
  /** ID of the guide who created the trip */
  guideId: string;
  /** Trip title */
  title: string;
  /** Trip description */
  description: string;
  /** Destination name */
  destination: string;
  /** Image URLs */
  images: string[];
  /** Duration in hours */
  durationHours: number;
  /** Duration in days (optional, for multi-day trips) */
  durationDays?: number;
  /** Maximum number of participants */
  maxParticipants: number;
  /** Current number of participants */
  currentParticipants: number;
  /** Price per person */
  price: number;
  /** Currency */
  currency: Currency;
  /** Services included in the trip */
  includedServices: string[];
  /** Services not included in the trip */
  excludedServices: string[];
  /** Meeting point details */
  meetingPoint: MeetingPoint;
  /** Trip itinerary */
  itinerary: ItineraryItem[];
  /** Available start dates */
  startDates: Date[];
  /** Trip status */
  status: TripStatus;
  /** Average rating */
  rating: number;
  /** Number of reviews */
  reviewCount: number;
  /** Timestamp when trip was created */
  createdAt: Date;
  /** Timestamp when trip was last updated */
  updatedAt: Date;
  /** Trip categories/tags */
  categories: string[];
  /** Languages available for this trip */
  languages: string[];
  /** Whether trip is featured */
  isFeatured?: boolean;
  /** Timestamp when trip was featured */
  featuredAt?: Date;
  /** Timestamp when featured status expires */
  featuredUntil?: Date;
  /** Admin ID who featured the trip */
  featuredBy?: string;
  /** Whether trip is suspended */
  isSuspended?: boolean;
  /** Timestamp when trip was suspended */
  suspendedAt?: Date;
  /** Admin ID who suspended the trip */
  suspendedBy?: string;
  /** Reason for suspension */
  suspensionReason?: string;
}

/**
 * Meeting point details
 */
export interface MeetingPoint {
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
  instructions?: string;
}

/**
 * Itinerary item
 */
export interface ItineraryItem {
  order: number;
  time: string;
  title: string;
  description: string;
  duration: number; // in minutes
  location?: string;
}

/**
 * Trip details including guide information
 */
export interface TripDetails extends Trip {
  guide: {
    id: string;
    firstName: string;
    lastName: string;
    rating: number;
    reviewCount: number;
    profileImage?: string;
    languages: string[];
  };
  recentReviews?: {
    id: string;
    touristName: string;
    rating: number;
    comment: string;
    createdAt: Date;
  }[];
}
