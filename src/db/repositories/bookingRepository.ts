/**
 * Booking Repository - PostgreSQL Operations
 */

import { query, transaction } from '../index';
import { Booking } from '../../models/Booking';

export interface CreateBookingDTO {
  tripId: string;
  guideId: string;
  touristId?: string;
  guestInfo?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  numberOfPeople: number;
  totalPrice: number;
  tripDate: Date;
  specialRequests?: string;
}

function generateBookingReference(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `BK-${dateStr}-${random}`;
}

export const bookingRepository = {
  /**
   * Find booking by ID
   */
  async findById(id: string): Promise<Booking | null> {
    const result = await query<any>(
      `SELECT b.*, t.title as trip_title, t.destination, t.meeting_point,
              g.first_name as guide_first_name, g.last_name as guide_last_name,
              g.phone as guide_phone, g.email as guide_email
       FROM bookings b
       LEFT JOIN trips t ON b.trip_id = t.id
       LEFT JOIN guides g ON b.guide_id = g.id
       WHERE b.id = $1`,
      [id]
    );
    return result.rows[0] ? mapToBooking(result.rows[0]) : null;
  },

  /**
   * Find booking by reference
   */
  async findByReference(reference: string): Promise<Booking | null> {
    const result = await query<any>(
      `SELECT b.*, t.title as trip_title, t.destination, t.meeting_point,
              g.first_name as guide_first_name, g.last_name as guide_last_name
       FROM bookings b
       LEFT JOIN trips t ON b.trip_id = t.id
       LEFT JOIN guides g ON b.guide_id = g.id
       WHERE b.booking_reference = $1`,
      [reference]
    );
    return result.rows[0] ? mapToBooking(result.rows[0]) : null;
  },

  /**
   * Create a new booking
   */
  async create(data: CreateBookingDTO): Promise<Booking> {
    const bookingReference = generateBookingReference();

    const result = await query<any>(
      `INSERT INTO bookings (
        booking_reference, trip_id, guide_id, tourist_id, guest_info,
        booking_type, number_of_people, total_price, currency, status,
        booking_date, trip_date, special_requests
      ) VALUES ($1, $2, $3, $4, $5, 'TRIP', $6, $7, 'SAR', 'PENDING', CURRENT_TIMESTAMP, $8, $9)
      RETURNING *`,
      [
        bookingReference,
        data.tripId,
        data.guideId,
        data.touristId || null,
        data.guestInfo ? JSON.stringify(data.guestInfo) : null,
        data.numberOfPeople,
        data.totalPrice,
        data.tripDate,
        data.specialRequests || null,
      ]
    );
    return mapToBooking(result.rows[0]);
  },

  /**
   * Update booking status
   */
  async updateStatus(id: string, status: string): Promise<boolean> {
    const result = await query(
      `UPDATE bookings SET status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id, status]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Confirm booking (after payment)
   */
  async confirm(id: string): Promise<boolean> {
    return this.updateStatus(id, 'CONFIRMED');
  },

  /**
   * Cancel booking
   */
  async cancel(id: string, reason?: string): Promise<boolean> {
    const result = await query(
      `UPDATE bookings SET status = 'CANCELLED', cancellation_reason = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id, reason || null]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Get bookings by tourist
   */
  async findByTourist(touristId: string): Promise<Booking[]> {
    const result = await query<any>(
      `SELECT b.*, t.title as trip_title, t.destination, t.images,
              g.first_name as guide_first_name, g.last_name as guide_last_name
       FROM bookings b
       LEFT JOIN trips t ON b.trip_id = t.id
       LEFT JOIN guides g ON b.guide_id = g.id
       WHERE b.tourist_id = $1
       ORDER BY b.created_at DESC`,
      [touristId]
    );
    return result.rows.map(mapToBooking);
  },

  /**
   * Get bookings by guide
   */
  async findByGuide(guideId: string): Promise<Booking[]> {
    const result = await query<any>(
      `SELECT b.*, t.title as trip_title, t.destination,
              tu.first_name as tourist_first_name, tu.last_name as tourist_last_name,
              tu.email as tourist_email, tu.phone as tourist_phone
       FROM bookings b
       LEFT JOIN trips t ON b.trip_id = t.id
       LEFT JOIN tourists tu ON b.tourist_id = tu.id
       WHERE b.guide_id = $1
       ORDER BY b.trip_date ASC`,
      [guideId]
    );
    return result.rows.map(mapToBooking);
  },

  /**
   * Get all bookings (admin)
   */
  async findAll(limit = 50, offset = 0): Promise<{ bookings: Booking[]; total: number }> {
    const countResult = await query<{ count: string }>(`SELECT COUNT(*) FROM bookings`);
    const total = parseInt(countResult.rows[0].count);

    const result = await query<any>(
      `SELECT b.*, t.title as trip_title, t.destination,
              g.first_name as guide_first_name, g.last_name as guide_last_name,
              tu.first_name as tourist_first_name, tu.last_name as tourist_last_name
       FROM bookings b
       LEFT JOIN trips t ON b.trip_id = t.id
       LEFT JOIN guides g ON b.guide_id = g.id
       LEFT JOIN tourists tu ON b.tourist_id = tu.id
       ORDER BY b.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      bookings: result.rows.map(mapToBooking),
      total,
    };
  },
};

/**
 * Map database row to Booking model
 */
function mapToBooking(row: any): Booking {
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    tripId: row.trip_id,
    guideId: row.guide_id,
    touristId: row.tourist_id,
    guestInfo: row.guest_info,
    bookingType: row.booking_type,
    numberOfPeople: row.number_of_people,
    totalPrice: parseFloat(row.total_price),
    currency: row.currency,
    status: row.status,
    bookingDate: new Date(row.booking_date),
    tripDate: new Date(row.trip_date),
    specialRequests: row.special_requests,
    cancellationReason: row.cancellation_reason,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export default bookingRepository;

