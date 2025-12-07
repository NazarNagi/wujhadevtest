/**
 * Trip Management Service
 * Handles admin operations for managing trips
 */

import { Trip } from '../../models/Trip';
import {
  AdminTripListItem,
  AdminTripDetails,
  AdminTripStats,
  TripManagementFilters,
} from '../../types/dto/admin/tripManagement';
import { PaginatedResult } from '../../types/dto';
import { getMockTrips, getMockTripById } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { adminRepository } from '../../db/repositories';
import { getMockBookingsByTrip } from '../../repositories/mockData/bookings';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { NotificationType, TripStatus } from '../../types/enums';
import { generateId } from '../../utils/generators';

// Mutable trips store for updates
let mutableTrips: Trip[] | null = null;

function getMutableTrips(): Trip[] {
  if (mutableTrips === null) {
    mutableTrips = [...getMockTrips()];
  }
  return mutableTrips;
}

function updateTrip(tripId: string, updates: Partial<Trip>): Trip | undefined {
  const trips = getMutableTrips();
  const index = trips.findIndex((t) => t.id === tripId);
  if (index === -1) return undefined;
  trips[index] = { ...trips[index], ...updates, updatedAt: new Date() };
  return trips[index];
}

function getTripFromStore(tripId: string): Trip | undefined {
  return getMutableTrips().find((t) => t.id === tripId);
}

/**
 * Reset the mutable trips store (for testing)
 */
export function resetMutableTrips(): void {
  mutableTrips = null;
}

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
 * Verify admin exists and is active
 */
async function verifyAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new TripManagementError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new TripManagementError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }
}

/**
 * Map trip to list item format
 */
function mapTripToListItem(trip: Trip): AdminTripListItem {
  const guide = getMockGuideById(trip.guideId);
  const bookings = getMockBookingsByTrip(trip.id);

  return {
    id: trip.id,
    title: trip.title,
    destination: trip.destination,
    guideId: trip.guideId,
    guideName: guide ? `${guide.firstName} ${guide.lastName}` : 'Unknown',
    status: trip.status,
    price: trip.price,
    currency: trip.currency,
    isFeatured: trip.isFeatured || false,
    isSuspended: trip.isSuspended || false,
    rating: trip.rating,
    reviewCount: trip.reviewCount,
    totalBookings: bookings.length,
    createdAt: trip.createdAt,
  };
}

/**
 * Map trip to detailed format
 */
function mapTripToDetails(trip: Trip): AdminTripDetails {
  const base = mapTripToListItem(trip);
  return {
    ...base,
    description: trip.description,
    images: trip.images,
    durationHours: trip.durationHours,
    durationDays: trip.durationDays,
    maxParticipants: trip.maxParticipants,
    currentParticipants: trip.currentParticipants,
    includedServices: trip.includedServices,
    excludedServices: trip.excludedServices,
    categories: trip.categories,
    languages: trip.languages,
    updatedAt: trip.updatedAt,
    featuredAt: trip.featuredAt,
    featuredUntil: trip.featuredUntil,
    featuredBy: trip.featuredBy,
    suspendedAt: trip.suspendedAt,
    suspendedBy: trip.suspendedBy,
    suspensionReason: trip.suspensionReason,
  };
}

/**
 * Get all trips with optional filters
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Paginated list of trips
 */
export async function getAllTrips(
  adminId: string,
  filters?: TripManagementFilters
): Promise<PaginatedResult<AdminTripListItem>> {
  await verifyAdmin(adminId);

  let trips = getMutableTrips();

  // Apply filters
  if (filters?.status) {
    trips = trips.filter((t) => t.status === filters.status);
  }

  if (filters?.isSuspended !== undefined) {
    trips = trips.filter((t) => (t.isSuspended || false) === filters.isSuspended);
  }

  if (filters?.isFeatured !== undefined) {
    trips = trips.filter((t) => (t.isFeatured || false) === filters.isFeatured);
  }

  if (filters?.guideId) {
    trips = trips.filter((t) => t.guideId === filters.guideId);
  }

  if (filters?.destination) {
    trips = trips.filter((t) =>
      t.destination.toLowerCase().includes(filters.destination!.toLowerCase())
    );
  }

  if (filters?.minRating !== undefined) {
    trips = trips.filter((t) => t.rating >= filters.minRating!);
  }

  if (filters?.search) {
    const search = filters.search.toLowerCase();
    trips = trips.filter(
      (t) =>
        t.title.toLowerCase().includes(search) ||
        t.destination.toLowerCase().includes(search)
    );
  }

  // Map to list items
  let items = trips.map(mapTripToListItem);

  // Sort
  const sortBy = filters?.sortBy || 'createdAt';
  const order = filters?.order || 'desc';

  items.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'createdAt') {
      comparison = a.createdAt.getTime() - b.createdAt.getTime();
    } else if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (sortBy === 'price') {
      comparison = a.price - b.price;
    } else if (sortBy === 'rating') {
      comparison = a.rating - b.rating;
    } else if (sortBy === 'bookings') {
      comparison = a.totalBookings - b.totalBookings;
    }
    return order === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginatedItems = items.slice(start, start + limit);

  return {
    data: paginatedItems,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Get detailed trip information
 * @param adminId - Admin ID performing the request
 * @param tripId - Trip ID to get details for
 * @returns Trip details
 */
export async function getAdminTripDetails(
  adminId: string,
  tripId: string
): Promise<AdminTripDetails> {
  await verifyAdmin(adminId);

  const trip = getTripFromStore(tripId) || getMockTripById(tripId);
  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  return mapTripToDetails(trip);
}

/**
 * Suspend a trip
 * @param adminId - Admin ID performing the action
 * @param tripId - Trip ID to suspend
 * @param reason - Reason for suspension
 * @returns Updated trip
 */
export async function suspendTrip(
  adminId: string,
  tripId: string,
  reason: string
): Promise<Trip> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new TripManagementError('Suspension reason is required', 'REASON_REQUIRED');
  }

  const trip = getTripFromStore(tripId) || getMockTripById(tripId);
  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.isSuspended) {
    throw new TripManagementError('Trip is already suspended', 'ALREADY_SUSPENDED');
  }

  const now = new Date();

  const updatedTrip = updateTrip(tripId, {
    isSuspended: true,
    suspendedAt: now,
    suspendedBy: adminId,
    suspensionReason: reason,
  });

  if (!updatedTrip) {
    throw new TripManagementError('Failed to update trip', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'suspend_trip',
    targetType: 'trip',
    targetId: tripId,
    previousValue: { isSuspended: false },
    newValue: { isSuspended: true, suspensionReason: reason },
    reason,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: trip.guideId,
    type: NotificationType.TRIP_SUSPENDED,
    title: 'Trip Suspended',
    message: `Your trip "${trip.title}" has been suspended. Reason: ${reason}`,
    data: { tripId, reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Trip ${tripId} suspended by admin ${adminId}`);

  return updatedTrip;
}

/**
 * Reactivate a suspended trip
 * @param adminId - Admin ID performing the action
 * @param tripId - Trip ID to reactivate
 * @param notes - Optional notes
 * @returns Updated trip
 */
export async function reactivateTrip(
  adminId: string,
  tripId: string,
  notes?: string
): Promise<Trip> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const trip = getTripFromStore(tripId) || getMockTripById(tripId);
  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (!trip.isSuspended) {
    throw new TripManagementError('Trip is not suspended', 'NOT_SUSPENDED');
  }

  const now = new Date();

  const updatedTrip = updateTrip(tripId, {
    isSuspended: false,
    suspendedAt: undefined,
    suspendedBy: undefined,
    suspensionReason: undefined,
  });

  if (!updatedTrip) {
    throw new TripManagementError('Failed to update trip', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'reactivate_trip',
    targetType: 'trip',
    targetId: tripId,
    previousValue: { isSuspended: true },
    newValue: { isSuspended: false },
    reason: notes,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: trip.guideId,
    type: NotificationType.TRIP_REACTIVATED,
    title: 'Trip Reactivated',
    message: `Your trip "${trip.title}" has been reactivated and is now visible to tourists.`,
    data: { tripId },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Trip ${tripId} reactivated by admin ${adminId}`);

  return updatedTrip;
}

/**
 * Delete a trip
 * @param adminId - Admin ID performing the action
 * @param tripId - Trip ID to delete
 * @param reason - Reason for deletion
 */
export async function deleteTrip(
  adminId: string,
  tripId: string,
  reason: string
): Promise<void> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new TripManagementError('Deletion reason is required', 'REASON_REQUIRED');
  }

  const trip = getTripFromStore(tripId) || getMockTripById(tripId);
  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  const now = new Date();

  // Mark trip as cancelled (soft delete)
  const updatedTrip = updateTrip(tripId, {
    status: TripStatus.CANCELLED,
  });

  if (!updatedTrip) {
    throw new TripManagementError('Failed to update trip', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'delete_trip',
    targetType: 'trip',
    targetId: tripId,
    previousValue: { status: trip.status },
    newValue: { status: TripStatus.CANCELLED },
    reason,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: trip.guideId,
    type: NotificationType.SYSTEM,
    title: 'Trip Deleted',
    message: `Your trip "${trip.title}" has been deleted by admin. Reason: ${reason}`,
    data: { tripId, reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Trip ${tripId} deleted by admin ${adminId}`);
}

/**
 * Feature a trip
 * @param adminId - Admin ID performing the action
 * @param tripId - Trip ID to feature
 * @param duration - Optional duration in days (default 7)
 * @returns Updated trip
 */
export async function featureTrip(
  adminId: string,
  tripId: string,
  duration?: number
): Promise<Trip> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const trip = getTripFromStore(tripId) || getMockTripById(tripId);
  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.isFeatured) {
    throw new TripManagementError('Trip is already featured', 'ALREADY_FEATURED');
  }

  if (trip.isSuspended) {
    throw new TripManagementError('Cannot feature a suspended trip', 'TRIP_SUSPENDED');
  }

  if (trip.status !== TripStatus.PUBLISHED) {
    throw new TripManagementError('Can only feature published trips', 'INVALID_STATUS');
  }

  const now = new Date();
  const durationDays = duration || 7;
  const featuredUntil = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

  const updatedTrip = updateTrip(tripId, {
    isFeatured: true,
    featuredAt: now,
    featuredUntil,
    featuredBy: adminId,
  });

  if (!updatedTrip) {
    throw new TripManagementError('Failed to update trip', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'feature_trip',
    targetType: 'trip',
    targetId: tripId,
    previousValue: { isFeatured: false },
    newValue: { isFeatured: true, featuredUntil },
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: trip.guideId,
    type: NotificationType.TRIP_FEATURED,
    title: 'Trip Featured!',
    message: `Your trip "${trip.title}" has been featured and will appear prominently in search results.`,
    data: { tripId, featuredUntil: featuredUntil.toISOString() },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Trip ${tripId} featured by admin ${adminId}`);

  return updatedTrip;
}

/**
 * Unfeature a trip
 * @param adminId - Admin ID performing the action
 * @param tripId - Trip ID to unfeature
 * @returns Updated trip
 */
export async function unfeatureTrip(
  adminId: string,
  tripId: string
): Promise<Trip> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const trip = getTripFromStore(tripId) || getMockTripById(tripId);
  if (!trip) {
    throw new TripManagementError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (!trip.isFeatured) {
    throw new TripManagementError('Trip is not featured', 'NOT_FEATURED');
  }

  const now = new Date();

  const updatedTrip = updateTrip(tripId, {
    isFeatured: false,
    featuredAt: undefined,
    featuredUntil: undefined,
    featuredBy: undefined,
  });

  if (!updatedTrip) {
    throw new TripManagementError('Failed to update trip', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'unfeature_trip',
    targetType: 'trip',
    targetId: tripId,
    previousValue: { isFeatured: true },
    newValue: { isFeatured: false },
  });

  console.log(`[ADMIN] Trip ${tripId} unfeatured by admin ${adminId}`);

  return updatedTrip;
}

/**
 * Get trip statistics
 * @param adminId - Admin ID performing the request
 * @returns Trip statistics
 */
export async function getTripStats(adminId: string): Promise<AdminTripStats> {
  await verifyAdmin(adminId);

  const trips = getMutableTrips();
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const total = trips.length;
  const published = trips.filter((t) => t.status === TripStatus.PUBLISHED).length;
  const draft = trips.filter((t) => t.status === TripStatus.DRAFT).length;
  const cancelled = trips.filter((t) => t.status === TripStatus.CANCELLED).length;
  const suspended = trips.filter((t) => t.isSuspended).length;
  const featured = trips.filter((t) => t.isFeatured).length;

  // Calculate total bookings
  let totalBookings = 0;
  for (const trip of trips) {
    const bookings = getMockBookingsByTrip(trip.id);
    totalBookings += bookings.length;
  }

  // Calculate average rating
  const publishedTrips = trips.filter((t) => t.status === TripStatus.PUBLISHED && t.rating > 0);
  const averageRating = publishedTrips.length > 0
    ? publishedTrips.reduce((sum, t) => sum + t.rating, 0) / publishedTrips.length
    : 0;

  const createdThisMonth = trips.filter((t) => t.createdAt >= monthAgo).length;

  return {
    total,
    published,
    draft,
    cancelled,
    suspended,
    featured,
    totalBookings,
    averageRating,
    createdThisMonth,
  };
}
