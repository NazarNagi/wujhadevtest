/**
 * Mock Booking Repository - In-memory implementation
 * Uses mock data stores for development and testing
 */

import { Booking } from '../../models/Booking';
import { BookingStatus, BookingType, Currency } from '../../types/enums';
import {
    getMockBookings,
    getMockBookingById,
    getMockBookingByReference,
    getMockBookingsByTourist,
    getMockBookingsByTrip,
    addMockBooking,
    updateMockBooking,
    mockBookings,
} from '../../repositories/mockData/bookings';
import { generateId, generateBookingReference } from '../../utils/generators';

export interface CreateBookingDTO {
    tripId: string;
    guideId?: string;
    touristId?: string;
    guestInfo?: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
    };
    numberOfPeople: number;
    tripDate: Date;
    specialRequests?: string;
}

export const mockBookingRepository = {
    /**
     * Find booking by ID
     */
    async findById(id: string): Promise<Booking | null> {
        const booking = getMockBookingById(id);
        return booking || null;
    },

    /**
     * Find booking by reference
     */
    async findByReference(reference: string): Promise<Booking | null> {
        const booking = getMockBookingByReference(reference);
        return booking || null;
    },

    /**
     * Get bookings by tourist
     */
    async findByTourist(touristId: string): Promise<Booking[]> {
        return getMockBookingsByTourist(touristId);
    },

    /**
     * Get bookings by trip
     */
    async findByTrip(tripId: string): Promise<Booking[]> {
        return getMockBookingsByTrip(tripId);
    },

    /**
     * Get bookings by guide
     */
    async findByGuide(guideId: string): Promise<Booking[]> {
        return getMockBookings().filter(b => b.guideId === guideId);
    },

    /**
     * Create a new booking
     */
    async create(data: CreateBookingDTO & { totalPrice: number }): Promise<Booking> {
        const newBooking: Booking = {
            id: generateId(),
            bookingReference: generateBookingReference(),
            tripId: data.tripId,
            guideId: data.guideId,
            touristId: data.touristId,
            guestInfo: data.guestInfo,
            bookingType: BookingType.TRIP,
            numberOfPeople: data.numberOfPeople,
            totalPrice: data.totalPrice,
            currency: Currency.SAR,
            status: BookingStatus.PENDING,
            bookingDate: new Date(),
            tripDate: data.tripDate,
            specialRequests: data.specialRequests,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        addMockBooking(newBooking);
        return newBooking;
    },

    /**
     * Update booking
     */
    async update(id: string, data: Partial<Booking>): Promise<Booking | null> {
        const updated = updateMockBooking(id, data);
        return updated || null;
    },

    /**
     * Confirm booking
     */
    async confirm(id: string): Promise<Booking | null> {
        return this.update(id, { status: BookingStatus.CONFIRMED });
    },

    /**
     * Cancel booking
     */
    async cancel(id: string, reason?: string): Promise<Booking | null> {
        return this.update(id, {
            status: BookingStatus.CANCELLED,
            cancellationReason: reason,
        });
    },

    /**
     * Complete booking
     */
    async complete(id: string): Promise<Booking | null> {
        return this.update(id, { status: BookingStatus.COMPLETED });
    },

    /**
     * Get all bookings (for admin)
     */
    async findAll(limit = 50, offset = 0): Promise<{ bookings: Booking[]; total: number }> {
        const allBookings = getMockBookings();
        const total = allBookings.length;
        const bookings = allBookings.slice(offset, offset + limit);

        return { bookings, total };
    },

    /**
     * Get bookings by status
     */
    async findByStatus(status: BookingStatus): Promise<Booking[]> {
        return getMockBookings().filter(b => b.status === status);
    },

    /**
     * Get upcoming bookings for tourist
     */
    async findUpcomingByTourist(touristId: string): Promise<Booking[]> {
        const now = new Date();
        return getMockBookingsByTourist(touristId).filter(
            b => b.tripDate > now && b.status !== BookingStatus.CANCELLED
        );
    },

    /**
     * Get past bookings for tourist
     */
    async findPastByTourist(touristId: string): Promise<Booking[]> {
        const now = new Date();
        return getMockBookingsByTourist(touristId).filter(
            b => b.tripDate <= now || b.status === BookingStatus.COMPLETED
        );
    },
};

export default mockBookingRepository;
