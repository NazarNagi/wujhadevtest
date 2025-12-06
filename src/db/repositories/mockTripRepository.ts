/**
 * Mock Trip Repository - In-memory implementation
 * Uses mock data stores for development and testing
 */

import { Trip } from '../../models/Trip';
import { TripStatus, Currency } from '../../types/enums';
import { mockTrips } from '../../repositories/mockData/trips';
import { generateId } from '../../utils/generators';

export interface CreateTripDTO {
    guideId: string;
    title: string;
    description: string;
    destination: string;
    images?: string[];
    durationHours: number;
    durationDays?: number;
    maxParticipants: number;
    price: number;
    includedServices?: string[];
    excludedServices?: string[];
    meetingPoint: {
        name: string;
        address: string;
        latitude?: number;
        longitude?: number;
        instructions?: string;
    };
    itinerary?: {
        order: number;
        time: string;
        title: string;
        description: string;
        duration: number;
        location?: string;
    }[];
    startDates?: Date[];
    categories?: string[];
    languages?: string[];
}

// Local mutable copy
let localMockTrips = [...mockTrips];

export const mockTripRepository = {
    /**
     * Find trip by ID
     */
    async findById(id: string): Promise<Trip | null> {
        const trip = localMockTrips.find(t => t.id === id);
        if (!trip || trip.isSuspended) return null;
        return trip;
    },

    /**
     * Get all published trips
     */
    async findPublished(limit = 50, offset = 0): Promise<{ trips: Trip[]; total: number }> {
        const publishedTrips = localMockTrips.filter(
            t => t.status === TripStatus.PUBLISHED && !t.isSuspended
        );
        const total = publishedTrips.length;
        const trips = publishedTrips.slice(offset, offset + limit);

        return { trips, total };
    },

    /**
     * Get trips by guide
     */
    async findByGuide(guideId: string): Promise<Trip[]> {
        return localMockTrips.filter(t => t.guideId === guideId && !t.isSuspended);
    },

    /**
     * Search trips
     */
    async search(
        filters: {
            destination?: string;
            category?: string;
            minPrice?: number;
            maxPrice?: number;
            date?: Date;
        },
        limit = 50,
        offset = 0
    ): Promise<{ trips: Trip[]; total: number }> {
        let filteredTrips = localMockTrips.filter(
            t => t.status === TripStatus.PUBLISHED && !t.isSuspended
        );

        if (filters.destination) {
            filteredTrips = filteredTrips.filter(
                t => t.destination.toLowerCase().includes(filters.destination!.toLowerCase())
            );
        }

        if (filters.category) {
            filteredTrips = filteredTrips.filter(
                t => t.categories.some(c => c.toLowerCase().includes(filters.category!.toLowerCase()))
            );
        }

        if (filters.minPrice !== undefined) {
            filteredTrips = filteredTrips.filter(t => t.price >= filters.minPrice!);
        }

        if (filters.maxPrice !== undefined) {
            filteredTrips = filteredTrips.filter(t => t.price <= filters.maxPrice!);
        }

        const total = filteredTrips.length;
        const trips = filteredTrips.slice(offset, offset + limit);

        return { trips, total };
    },

    /**
     * Create a new trip
     */
    async create(data: CreateTripDTO): Promise<Trip> {
        const newTrip: Trip = {
            id: generateId(),
            guideId: data.guideId,
            title: data.title,
            description: data.description,
            destination: data.destination,
            images: data.images || [],
            durationHours: data.durationHours,
            durationDays: data.durationDays,
            maxParticipants: data.maxParticipants,
            currentParticipants: 0,
            price: data.price,
            currency: Currency.SAR,
            includedServices: data.includedServices || [],
            excludedServices: data.excludedServices || [],
            meetingPoint: data.meetingPoint,
            itinerary: data.itinerary || [],
            startDates: data.startDates || [],
            status: TripStatus.DRAFT,
            rating: 0,
            reviewCount: 0,
            categories: data.categories || [],
            languages: data.languages || ['Arabic'],
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        localMockTrips.push(newTrip);
        return newTrip;
    },

    /**
     * Update trip
     */
    async update(id: string, data: Partial<Trip>): Promise<Trip | null> {
        const index = localMockTrips.findIndex(t => t.id === id);
        if (index === -1) return null;

        localMockTrips[index] = {
            ...localMockTrips[index],
            ...data,
            updatedAt: new Date()
        };
        return localMockTrips[index];
    },

    /**
     * Publish trip
     */
    async publish(id: string): Promise<Trip | null> {
        return this.update(id, { status: TripStatus.PUBLISHED });
    },

    /**
     * Get all trips (for admin)
     */
    async findAll(limit = 50, offset = 0): Promise<{ trips: Trip[]; total: number }> {
        const allTrips = localMockTrips.filter(t => !t.isSuspended);
        const total = allTrips.length;
        const trips = allTrips.slice(offset, offset + limit);

        return { trips, total };
    },

    /**
     * Suspend trip
     */
    async suspend(id: string, adminId: string, reason: string): Promise<Trip | null> {
        return this.update(id, {
            isSuspended: true,
            suspendedAt: new Date(),
            suspendedBy: adminId,
            suspensionReason: reason,
        });
    },

    /**
     * Reactivate trip
     */
    async reactivate(id: string): Promise<Trip | null> {
        return this.update(id, {
            isSuspended: false,
            suspendedAt: undefined,
            suspendedBy: undefined,
            suspensionReason: undefined,
        });
    },

    /**
     * Feature trip
     */
    async feature(id: string, adminId: string): Promise<Trip | null> {
        return this.update(id, {
            isFeatured: true,
            featuredAt: new Date(),
            featuredBy: adminId,
        });
    },

    /**
     * Unfeature trip
     */
    async unfeature(id: string): Promise<Trip | null> {
        return this.update(id, {
            isFeatured: false,
            featuredAt: undefined,
            featuredBy: undefined,
        });
    },

    /**
     * Get featured trips
     */
    async findFeatured(limit = 10): Promise<Trip[]> {
        return localMockTrips
            .filter(t => t.isFeatured && t.status === TripStatus.PUBLISHED && !t.isSuspended)
            .slice(0, limit);
    },

    /**
     * Delete trip (soft delete)
     */
    async softDelete(id: string): Promise<boolean> {
        const index = localMockTrips.findIndex(t => t.id === id);
        if (index === -1) return false;

        localMockTrips[index] = {
            ...localMockTrips[index],
            status: TripStatus.CANCELLED,
            updatedAt: new Date(),
        };
        return true;
    },
};

export default mockTripRepository;
