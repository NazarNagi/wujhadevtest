/**
 * Trip Management Service for Guide
 * Handles creating, updating, and managing trips
 */

import { Trip, ItineraryItem, TripDetails } from '../../models/Trip';
import { TripStatus, Currency, BookingStatus } from '../../types/enums';
import { CreateTripDTO, UpdateTripDTO, TripFilters, TripStats } from '../../types/dto/guide';
import { Booking } from '../../models/Booking';
import { Review } from '../../models/Review';
import { VerificationStatus } from '../../models/Guide';
import {
  getMockTripById,
  getMockTripsByGuide,
  mockTrips,
} from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockBookingsByTrip } from '../../repositories/mockData/bookings';
import { getMockReviewsByTrip } from '../../repositories/mockData/stores';
import { generateId } from '../../utils/generators';
import { isNonEmptyString, isPositiveNumber } from '../../utils/validators';
import { GUIDE } from '../../config/constants';

/**
 * Custom error class for trip management errors
 */
export class TripManagementError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'TripManagementError';
  }
}

/**
 * Validates trip data
 */
function validateTripData(data: CreateTripDTO | UpdateTripDTO): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if ('title' in data && data.title !== undefined && !isNonEmptyString(data.title)) {
    errors.push('Title is required');
  }

  if ('description' in data && data.description !== undefined && !isNonEmptyString(data.description)) {
    errors.push('Description is required');
  }

  if ('destination' in data && data.destination !== undefined && !isNonEmptyString(data.destination)) {
    errors.push('Destination is required');
  }

  if ('durationHours' in data && data.durationHours !== undefined && !isPositiveNumber(data.durationHours)) {
    errors.push('Duration hours must be positive');
  }

  if ('maxParticipants' in data && data.maxParticipants !== undefined) {
    if (!isPositiveNumber(data.maxParticipants) || data.maxParticipants < 1) {
      errors.push('Max participants must be at least 1');
    }
  }

  if ('price' in data && data.price !== undefined && !isPositiveNumber(data.price)) {
    errors.push('Price must be positive');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Creates a new trip
 * @param guideId - Guide ID
 * @param data - Trip data
 * @returns Created trip
 */
export async function createTrip(guideId: string, data: CreateTripDTO): Promise<Trip> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new TripManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // CRITICAL: Only verified guides can create trips
  if (guide.verificationStatus !== VerificationStatus.VERIFIED) {
    throw new TripManagementError(
      'Guide must be verified to create trips. Current status: ' + guide.verificationStatus,
      'GUIDE_NOT_VERIFIED'
    );
  }

  // Validate trip data
  const validation = validateTripData(data);
  if (!validation.isValid) {
    throw new TripManagementError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  const trip: Trip = {
    id: generateId(),
    guideId,
    title: data.title,
    description: data.description,
    destination: data.destination,
    images: data.images || [],
    durationHours: data.durationHours,
    durationDays: data.durationDays,
    maxParticipants: data.maxParticipants,
    currentParticipants: 0,
    price: data.price,
    currency: data.currency || Currency.SAR,
    includedServices: data.includedServices,
    excludedServices: data.excludedServices,
    meetingPoint: data.meetingPoint,
    itinerary: data.itinerary || [],
    startDates: data.startDates?.map((d) => new Date(d)) || [],
    status: TripStatus.PUBLISHED,
    rating: 0,
    reviewCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    categories: data.categories || [],
    languages: data.languages || guide.languages,
  };

  // Add to mock data
  mockTrips.push(trip);

  return trip;
}

/**
 * Updates an existing trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @param data - Update data
 * @returns Updated trip
 */
export async function updateTrip(guideId: string, tripId: string, data: UpdateTripDTO): Promise<Trip> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  // Validate update data
  const validation = validateTripData(data);
  if (!validation.isValid) {
    throw new TripManagementError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Update trip
  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index === -1) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  const updatedTrip: Trip = {
    ...trip,
    title: data.title ?? trip.title,
    description: data.description ?? trip.description,
    destination: data.destination ?? trip.destination,
    durationHours: data.durationHours ?? trip.durationHours,
    durationDays: data.durationDays ?? trip.durationDays,
    maxParticipants: data.maxParticipants ?? trip.maxParticipants,
    price: data.price ?? trip.price,
    includedServices: data.includedServices ?? trip.includedServices,
    excludedServices: data.excludedServices ?? trip.excludedServices,
    meetingPoint: data.meetingPoint ?? trip.meetingPoint,
    categories: data.categories ?? trip.categories,
    languages: data.languages ?? trip.languages,
    updatedAt: new Date(),
  };

  mockTrips[index] = updatedTrip;

  return updatedTrip;
}

/**
 * Deletes a trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 */
export async function deleteTrip(guideId: string, tripId: string): Promise<void> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  // Check for active bookings
  const bookings = getMockBookingsByTrip(tripId);
  const activeBookings = bookings.filter(
    (b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.PENDING
  );

  if (activeBookings.length > 0) {
    throw new TripManagementError(
      'Cannot delete trip with active bookings',
      'HAS_ACTIVE_BOOKINGS'
    );
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    mockTrips.splice(index, 1);
  }
}

/**
 * Saves a trip as draft
 * @param guideId - Guide ID
 * @param data - Trip data
 * @returns Created draft trip
 */
export async function saveTripAsDraft(guideId: string, data: CreateTripDTO): Promise<Trip> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new TripManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // CRITICAL: Only verified guides can save trips as draft
  if (guide.verificationStatus !== VerificationStatus.VERIFIED) {
    throw new TripManagementError(
      'Guide must be verified to save trips as draft. Current status: ' + guide.verificationStatus,
      'GUIDE_NOT_VERIFIED'
    );
  }

  const trip: Trip = {
    id: generateId(),
    guideId,
    title: data.title,
    description: data.description,
    destination: data.destination,
    images: data.images || [],
    durationHours: data.durationHours,
    durationDays: data.durationDays,
    maxParticipants: data.maxParticipants,
    currentParticipants: 0,
    price: data.price,
    currency: data.currency || Currency.SAR,
    includedServices: data.includedServices,
    excludedServices: data.excludedServices,
    meetingPoint: data.meetingPoint,
    itinerary: data.itinerary || [],
    startDates: data.startDates?.map((d) => new Date(d)) || [],
    status: TripStatus.DRAFT,
    rating: 0,
    reviewCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    categories: data.categories || [],
    languages: data.languages || guide.languages,
  };

  mockTrips.push(trip);

  return trip;
}

/**
 * Publishes a draft trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @returns Published trip
 */
export async function publishTrip(guideId: string, tripId: string): Promise<Trip> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  // CRITICAL: Only verified guides can publish trips
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new TripManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }
  if (guide.verificationStatus !== VerificationStatus.VERIFIED) {
    throw new TripManagementError(
      'Guide must be verified to publish trips. Current status: ' + guide.verificationStatus,
      'GUIDE_NOT_VERIFIED'
    );
  }

  if (trip.status === TripStatus.PUBLISHED) {
    throw new TripManagementError('Trip is already published', 'ALREADY_PUBLISHED');
  }

  // Validate trip has required fields for publishing
  if (!trip.title || !trip.description || !trip.destination || !trip.price || !trip.durationHours) {
    throw new TripManagementError(
      'Trip must have title, description, destination, price, and duration to publish',
      'INCOMPLETE_TRIP'
    );
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    mockTrips[index] = {
      ...trip,
      status: TripStatus.PUBLISHED,
      updatedAt: new Date(),
    };
    return mockTrips[index];
  }

  throw new TripManagementError('Failed to publish trip', 'PUBLISH_FAILED');
}

/**
 * Unpublishes a trip (sets to draft)
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @returns Unpublished trip
 */
export async function unpublishTrip(guideId: string, tripId: string): Promise<Trip> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  if (trip.status === TripStatus.DRAFT) {
    throw new TripManagementError('Trip is already a draft', 'ALREADY_DRAFT');
  }

  // Check for upcoming confirmed bookings
  const bookings = getMockBookingsByTrip(tripId);
  const upcomingBookings = bookings.filter(
    (b) =>
      (b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.PENDING) &&
      new Date(b.tripDate) > new Date()
  );

  if (upcomingBookings.length > 0) {
    throw new TripManagementError(
      'Cannot unpublish trip with upcoming bookings',
      'HAS_UPCOMING_BOOKINGS'
    );
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    mockTrips[index] = {
      ...trip,
      status: TripStatus.DRAFT,
      updatedAt: new Date(),
    };
    return mockTrips[index];
  }

  throw new TripManagementError('Failed to unpublish trip', 'UNPUBLISH_FAILED');
}

/**
 * Gets all trips for a guide with optional filters
 * @param guideId - Guide ID
 * @param filters - Optional filters
 * @returns List of trips
 */
export async function getMyTrips(guideId: string, filters?: TripFilters): Promise<Trip[]> {
  let trips = getMockTripsByGuide(guideId);

  if (filters?.status) {
    trips = trips.filter((t) => t.status === filters.status);
  }

  if (filters?.destination) {
    trips = trips.filter((t) =>
      t.destination.toLowerCase().includes(filters.destination!.toLowerCase())
    );
  }

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const start = (page - 1) * limit;

  return trips.slice(start, start + limit);
}

/**
 * Gets trip details for guide view
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @returns Trip details
 */
export async function getTripDetails(guideId: string, tripId: string): Promise<TripDetails> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new TripManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const reviews = getMockReviewsByTrip(tripId).slice(0, 5);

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
    recentReviews: reviews.map((r) => ({
      id: r.id,
      touristName: 'Tourist', // Would be fetched in real implementation
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
    })),
  };
}

/**
 * Gets all draft trips for a guide
 * @param guideId - Guide ID
 * @returns List of draft trips
 */
export async function getDraftTrips(guideId: string): Promise<Trip[]> {
  return getMockTripsByGuide(guideId).filter((t) => t.status === TripStatus.DRAFT);
}

/**
 * Gets all published trips for a guide
 * @param guideId - Guide ID
 * @returns List of published trips
 */
export async function getPublishedTrips(guideId: string): Promise<Trip[]> {
  return getMockTripsByGuide(guideId).filter((t) => t.status === TripStatus.PUBLISHED);
}

/**
 * Uploads images for a trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @param imageUrls - Image URLs to add
 * @returns Updated image URLs
 */
export async function uploadTripImages(
  guideId: string,
  tripId: string,
  imageUrls: string[]
): Promise<string[]> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  const totalImages = trip.images.length + imageUrls.length;
  if (totalImages > GUIDE.MAX_TRIP_IMAGES) {
    throw new TripManagementError(
      `Cannot have more than ${GUIDE.MAX_TRIP_IMAGES} images per trip`,
      'TOO_MANY_IMAGES'
    );
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    const updatedImages = [...trip.images, ...imageUrls];
    mockTrips[index] = {
      ...trip,
      images: updatedImages,
      updatedAt: new Date(),
    };
    return updatedImages;
  }

  throw new TripManagementError('Failed to upload images', 'UPLOAD_FAILED');
}

/**
 * Deletes an image from a trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @param imageUrl - Image URL to delete
 */
export async function deleteTripImage(
  guideId: string,
  tripId: string,
  imageUrl: string
): Promise<void> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    mockTrips[index] = {
      ...trip,
      images: trip.images.filter((img) => img !== imageUrl),
      updatedAt: new Date(),
    };
  }
}

/**
 * Updates trip itinerary
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @param itinerary - New itinerary
 */
export async function updateItinerary(
  guideId: string,
  tripId: string,
  itinerary: ItineraryItem[]
): Promise<void> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    mockTrips[index] = {
      ...trip,
      itinerary,
      updatedAt: new Date(),
    };
  }
}

/**
 * Adds a date to trip's available dates
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @param date - Date to add
 */
export async function addTripDate(guideId: string, tripId: string, date: Date): Promise<void> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  const newDate = new Date(date);
  if (newDate <= new Date()) {
    throw new TripManagementError('Date must be in the future', 'INVALID_DATE');
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    mockTrips[index] = {
      ...trip,
      startDates: [...trip.startDates, newDate],
      updatedAt: new Date(),
    };
  }
}

/**
 * Removes a date from trip's available dates
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @param date - Date to remove
 */
export async function removeTripDate(guideId: string, tripId: string, date: Date): Promise<void> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  // Check if there are bookings for this date
  const bookings = getMockBookingsByTrip(tripId);
  const dateToRemove = new Date(date);
  const hasBookingsOnDate = bookings.some(
    (b) =>
      new Date(b.tripDate).toDateString() === dateToRemove.toDateString() &&
      b.status !== BookingStatus.CANCELLED
  );

  if (hasBookingsOnDate) {
    throw new TripManagementError(
      'Cannot remove date with existing bookings',
      'HAS_BOOKINGS'
    );
  }

  const index = mockTrips.findIndex((t) => t.id === tripId);
  if (index !== -1) {
    mockTrips[index] = {
      ...trip,
      startDates: trip.startDates.filter(
        (d) => new Date(d).toDateString() !== dateToRemove.toDateString()
      ),
      updatedAt: new Date(),
    };
  }
}

/**
 * Gets statistics for a trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @returns Trip statistics
 */
export async function getTripStats(guideId: string, tripId: string): Promise<TripStats> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  const bookings = getMockBookingsByTrip(tripId);
  const reviews = getMockReviewsByTrip(tripId);

  const completedBookings = bookings.filter((b) => b.status === BookingStatus.COMPLETED);
  const cancelledBookings = bookings.filter((b) => b.status === BookingStatus.CANCELLED);

  const totalRevenue = completedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return {
    tripId,
    totalBookings: bookings.length,
    completedBookings: completedBookings.length,
    cancelledBookings: cancelledBookings.length,
    totalRevenue,
    averageRating: Math.round(averageRating * 10) / 10,
    reviewCount: reviews.length,
  };
}

/**
 * Gets all bookings for a trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @returns List of bookings
 */
export async function getTripBookings(guideId: string, tripId: string): Promise<Booking[]> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  return getMockBookingsByTrip(tripId);
}

/**
 * Gets all reviews for a trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @returns List of reviews
 */
export async function getTripReviews(guideId: string, tripId: string): Promise<Review[]> {
  const trip = getMockTripById(tripId);

  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new TripManagementError('Unauthorized: You do not own this trip', 'UNAUTHORIZED');
  }

  return getMockReviewsByTrip(tripId);
}
