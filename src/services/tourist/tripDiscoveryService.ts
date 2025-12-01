/**
 * Trip Discovery Service
 * Handles trip search, filtering, and browsing - available to both guests and registered tourists
 */

import { Trip, TripDetails } from '../../models/Trip';
import { TripSearchFilters, PaginatedResult } from '../../types/dto';
import { TripStatus } from '../../types/enums';
import { getMockTrips, getMockTripById, getMockTripsByDestination, getMockTripsByGuide } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockReviewsByTrip } from '../../repositories/mockData/stores';
import { PAGINATION } from '../../config/constants';

/**
 * Custom error class for trip discovery errors
 */
export class TripDiscoveryError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'TripDiscoveryError';
  }
}

/**
 * Searches trips based on filters
 * @param filters - Search filters
 * @returns Paginated list of trips
 */
export async function searchTrips(filters: TripSearchFilters): Promise<PaginatedResult<Trip>> {
  let trips = getMockTrips().filter((trip) => trip.status === TripStatus.PUBLISHED);

  // Apply text search
  if (filters.query) {
    const query = filters.query.toLowerCase();
    trips = trips.filter(
      (trip) =>
        trip.title.toLowerCase().includes(query) ||
        trip.description.toLowerCase().includes(query) ||
        trip.destination.toLowerCase().includes(query)
    );
  }

  // Apply destination filter
  if (filters.destination) {
    trips = trips.filter(
      (trip) => trip.destination.toLowerCase() === filters.destination!.toLowerCase()
    );
  }

  // Apply price filters
  if (filters.priceMin !== undefined) {
    trips = trips.filter((trip) => trip.price >= filters.priceMin!);
  }
  if (filters.priceMax !== undefined) {
    trips = trips.filter((trip) => trip.price <= filters.priceMax!);
  }

  // Apply duration filter
  if (filters.duration) {
    const durationLower = filters.duration.toLowerCase();
    if (durationLower === 'half-day') {
      trips = trips.filter((trip) => trip.durationHours <= 4);
    } else if (durationLower === 'full-day') {
      trips = trips.filter((trip) => trip.durationHours > 4 && trip.durationHours <= 8);
    } else if (durationLower === 'multi-day') {
      trips = trips.filter((trip) => trip.durationDays && trip.durationDays > 1);
    }
  }

  // Apply rating filter
  if (filters.rating !== undefined) {
    trips = trips.filter((trip) => trip.rating >= filters.rating!);
  }

  // Apply date filter
  if (filters.dateFrom || filters.dateTo) {
    trips = trips.filter((trip) => {
      return trip.startDates.some((date) => {
        const tripDate = new Date(date);
        if (filters.dateFrom && tripDate < new Date(filters.dateFrom)) return false;
        if (filters.dateTo && tripDate > new Date(filters.dateTo)) return false;
        return true;
      });
    });
  }

  // Apply language filter
  if (filters.language) {
    trips = trips.filter((trip) =>
      trip.languages.some((lang) => lang.toLowerCase() === filters.language!.toLowerCase())
    );
  }

  // Apply guide filter
  if (filters.guideId) {
    trips = trips.filter((trip) => trip.guideId === filters.guideId);
  }

  // Calculate pagination
  const page = filters.page || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(filters.limit || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const total = trips.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const paginatedTrips = trips.slice(startIndex, startIndex + limit);

  return {
    data: paginatedTrips,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Gets detailed information about a trip
 * @param tripId - Trip ID
 * @returns Trip details including guide info and recent reviews
 * @throws TripDiscoveryError if trip not found
 */
export async function getTripDetails(tripId: string): Promise<TripDetails> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripDiscoveryError('Trip not found', 'NOT_FOUND');
  }

  if (trip.status !== TripStatus.PUBLISHED) {
    throw new TripDiscoveryError('Trip is not available', 'NOT_AVAILABLE');
  }

  // Get guide information
  const guide = getMockGuideById(trip.guideId);
  if (!guide) {
    throw new TripDiscoveryError('Guide information not available', 'GUIDE_NOT_FOUND');
  }

  // Get recent reviews
  const reviews = getMockReviewsByTrip(tripId);
  const recentReviews = reviews.slice(0, 3).map((review) => ({
    id: review.id,
    touristName: 'Anonymous', // In real app, would fetch tourist name
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  }));

  return {
    ...trip,
    guide: {
      id: guide.id,
      firstName: guide.firstName,
      lastName: guide.lastName,
      rating: guide.rating,
      reviewCount: guide.reviewCount,
      profileImage: guide.profileImage,
      languages: guide.languages,
    },
    recentReviews,
  };
}

/**
 * Gets trips by destination
 * @param destination - Destination name
 * @returns List of trips in the destination
 */
export async function getTripsByDestination(destination: string): Promise<Trip[]> {
  const trips = getMockTripsByDestination(destination);
  return trips.filter((trip) => trip.status === TripStatus.PUBLISHED);
}

/**
 * Gets trips by guide
 * @param guideId - Guide ID
 * @returns List of trips by the guide
 */
export async function getTripsByGuide(guideId: string): Promise<Trip[]> {
  const trips = getMockTripsByGuide(guideId);
  return trips.filter((trip) => trip.status === TripStatus.PUBLISHED);
}

/**
 * Gets popular trips (highest rated)
 * @param limit - Number of trips to return
 * @returns List of popular trips
 */
export async function getPopularTrips(limit: number = 10): Promise<Trip[]> {
  const trips = getMockTrips()
    .filter((trip) => trip.status === TripStatus.PUBLISHED)
    .sort((a, b) => {
      // Sort by rating first, then by review count
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.reviewCount - a.reviewCount;
    });

  return trips.slice(0, limit);
}

/**
 * Gets upcoming trips (with nearest start dates)
 * @param limit - Number of trips to return
 * @returns List of upcoming trips
 */
export async function getUpcomingTrips(limit: number = 10): Promise<Trip[]> {
  const now = new Date();
  const trips = getMockTrips()
    .filter((trip) => {
      if (trip.status !== TripStatus.PUBLISHED) return false;
      return trip.startDates.some((date) => new Date(date) > now);
    })
    .sort((a, b) => {
      const aNextDate = a.startDates
        .map((d) => new Date(d))
        .filter((d) => d > now)
        .sort((x, y) => x.getTime() - y.getTime())[0];
      const bNextDate = b.startDates
        .map((d) => new Date(d))
        .filter((d) => d > now)
        .sort((x, y) => x.getTime() - y.getTime())[0];
      return aNextDate.getTime() - bNextDate.getTime();
    });

  return trips.slice(0, limit);
}

/**
 * Filters trips with advanced criteria
 * @param filters - Filter criteria
 * @returns List of filtered trips
 */
export async function filterTrips(filters: {
  destination?: string;
  priceMin?: number;
  priceMax?: number;
  duration?: string;
  rating?: number;
  date?: { from: Date; to: Date };
  language?: string;
}): Promise<Trip[]> {
  const result = await searchTrips({
    destination: filters.destination,
    priceMin: filters.priceMin,
    priceMax: filters.priceMax,
    duration: filters.duration,
    rating: filters.rating,
    dateFrom: filters.date?.from,
    dateTo: filters.date?.to,
    language: filters.language,
    limit: 100, // Return all matches
  });

  return result.data;
}

/**
 * Gets all available destinations
 * @returns List of unique destinations
 */
export async function getAvailableDestinations(): Promise<string[]> {
  const trips = getMockTrips().filter((trip) => trip.status === TripStatus.PUBLISHED);
  const destinations = new Set(trips.map((trip) => trip.destination));
  return Array.from(destinations).sort();
}

/**
 * Gets trips by category
 * @param category - Category name
 * @returns List of trips in the category
 */
export async function getTripsByCategory(category: string): Promise<Trip[]> {
  const trips = getMockTrips().filter(
    (trip) =>
      trip.status === TripStatus.PUBLISHED &&
      trip.categories.some((cat) => cat.toLowerCase() === category.toLowerCase())
  );
  return trips;
}

/**
 * Gets all available categories
 * @returns List of unique categories
 */
export async function getAvailableCategories(): Promise<string[]> {
  const trips = getMockTrips().filter((trip) => trip.status === TripStatus.PUBLISHED);
  const categories = new Set<string>();
  trips.forEach((trip) => trip.categories.forEach((cat) => categories.add(cat)));
  return Array.from(categories).sort();
}
