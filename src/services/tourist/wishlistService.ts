/**
 * Wishlist Service
 * Handles wishlist/favorites management for registered tourists only
 */

import { Trip } from '../../models/Trip';
import { getMockTouristById, updateMockTourist } from '../../repositories/mockData/tourists';
import { getMockTripById, getMockTrips } from '../../repositories/mockData/trips';
import { TripStatus } from '../../types/enums';

/**
 * Custom error class for wishlist errors
 */
export class WishlistError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'WishlistError';
  }
}

/**
 * Adds a trip to the wishlist
 * @param touristId - Tourist ID
 * @param tripId - Trip ID to add
 * @throws WishlistError if operation fails
 */
export async function addToWishlist(touristId: string, tripId: string): Promise<void> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new WishlistError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Verify trip exists
  const trip = getMockTripById(tripId);
  if (!trip) {
    throw new WishlistError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Check if trip is published
  if (trip.status !== TripStatus.PUBLISHED) {
    throw new WishlistError('Trip is not available', 'TRIP_NOT_AVAILABLE');
  }

  // Check if already in wishlist
  if (tourist.wishlist.includes(tripId)) {
    throw new WishlistError('Trip is already in wishlist', 'ALREADY_IN_WISHLIST');
  }

  // Add to wishlist
  const updatedWishlist = [...tourist.wishlist, tripId];
  updateMockTourist(touristId, { wishlist: updatedWishlist });
}

/**
 * Removes a trip from the wishlist
 * @param touristId - Tourist ID
 * @param tripId - Trip ID to remove
 * @throws WishlistError if operation fails
 */
export async function removeFromWishlist(touristId: string, tripId: string): Promise<void> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new WishlistError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Check if in wishlist
  if (!tourist.wishlist.includes(tripId)) {
    throw new WishlistError('Trip is not in wishlist', 'NOT_IN_WISHLIST');
  }

  // Remove from wishlist
  const updatedWishlist = tourist.wishlist.filter((id) => id !== tripId);
  updateMockTourist(touristId, { wishlist: updatedWishlist });
}

/**
 * Gets all trips in the wishlist
 * @param touristId - Tourist ID
 * @returns List of trips in wishlist
 * @throws WishlistError if tourist not found
 */
export async function getWishlist(touristId: string): Promise<Trip[]> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new WishlistError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Get trip details for each wishlist item
  const trips: Trip[] = [];
  for (const tripId of tourist.wishlist) {
    const trip = getMockTripById(tripId);
    // Only include trips that still exist and are published
    if (trip && trip.status === TripStatus.PUBLISHED) {
      trips.push(trip);
    }
  }

  return trips;
}

/**
 * Checks if a trip is in the wishlist
 * @param touristId - Tourist ID
 * @param tripId - Trip ID to check
 * @returns true if trip is in wishlist
 * @throws WishlistError if tourist not found
 */
export async function isInWishlist(touristId: string, tripId: string): Promise<boolean> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new WishlistError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  return tourist.wishlist.includes(tripId);
}

/**
 * Gets the count of items in the wishlist
 * @param touristId - Tourist ID
 * @returns Number of items in wishlist
 * @throws WishlistError if tourist not found
 */
export async function getWishlistCount(touristId: string): Promise<number> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new WishlistError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  return tourist.wishlist.length;
}

/**
 * Clears the entire wishlist
 * @param touristId - Tourist ID
 * @throws WishlistError if operation fails
 */
export async function clearWishlist(touristId: string): Promise<void> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new WishlistError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  updateMockTourist(touristId, { wishlist: [] });
}

/**
 * Toggles a trip in the wishlist (add if not present, remove if present)
 * @param touristId - Tourist ID
 * @param tripId - Trip ID to toggle
 * @returns true if trip was added, false if removed
 * @throws WishlistError if operation fails
 */
export async function toggleWishlist(touristId: string, tripId: string): Promise<boolean> {
  const isIn = await isInWishlist(touristId, tripId);

  if (isIn) {
    await removeFromWishlist(touristId, tripId);
    return false;
  } else {
    await addToWishlist(touristId, tripId);
    return true;
  }
}
