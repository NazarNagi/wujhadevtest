import { Trip, MeetingPoint, ItineraryItem } from '../../models/Trip';
import { TripStatus, Currency } from '../../types/enums';

/**
 * Empty trips data for EmptyDatabaseBranch testing
 * To restore sample data, checkout from Refactoring or main branch
 */
export const mockTrips: Trip[] = [];

/**
 * Get all mock trips
 */
export function getMockTrips(): Trip[] {
  return mockTrips;
}

/**
 * Get trip by ID
 */
export function getMockTripById(id: string): Trip | undefined {
  return mockTrips.find((trip) => trip.id === id);
}

/**
 * Get trips by guide ID
 */
export function getMockTripsByGuide(guideId: string): Trip[] {
  return mockTrips.filter((trip) => trip.guideId === guideId);
}

/**
 * Get trips by destination
 */
export function getMockTripsByDestination(destination: string): Trip[] {
  return mockTrips.filter(
    (trip) => trip.destination.toLowerCase() === destination.toLowerCase()
  );
}

/**
 * Add a new trip
 */
export function addMockTrip(trip: Trip): void {
  mockTrips.push(trip);
}

/**
 * Update a trip
 */
export function updateMockTrip(id: string, updates: Partial<Trip>): Trip | null {
  const index = mockTrips.findIndex((trip) => trip.id === id);
  if (index === -1) return null;
  mockTrips[index] = { ...mockTrips[index], ...updates };
  return mockTrips[index];
}

/**
 * Delete a trip
 */
export function deleteMockTrip(id: string): boolean {
  const index = mockTrips.findIndex((trip) => trip.id === id);
  if (index === -1) return false;
  mockTrips.splice(index, 1);
  return true;
}

/**
 * Reset trips to empty state
 */
export function resetMockTrips(): void {
  mockTrips.length = 0;
}
