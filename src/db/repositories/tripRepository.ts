/**
 * Trip Repository - PostgreSQL Operations
 */

import { query } from '../index';
import { Trip } from '../../models/Trip';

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
  currency?: string;
  includedServices?: string[];
  excludedServices?: string[];
  meetingPoint: object;
  itinerary?: object[];
  startDates?: Date[];
  categories?: string[];
  languages?: string[];
}

export const tripRepository = {
  /**
   * Find trip by ID
   */
  async findById(id: string): Promise<Trip | null> {
    const result = await query<any>(
      `SELECT t.*, g.first_name as guide_first_name, g.last_name as guide_last_name, 
              g.profile_image as guide_image, g.rating as guide_rating
       FROM trips t
       LEFT JOIN guides g ON t.guide_id = g.id
       WHERE t.id = $1`,
      [id]
    );
    return result.rows[0] ? mapToTrip(result.rows[0]) : null;
  },

  /**
   * Create a new trip
   */
  async create(data: CreateTripDTO): Promise<Trip> {
    const result = await query<any>(
      `INSERT INTO trips (
        guide_id, title, description, destination, images,
        duration_hours, duration_days, max_participants, price, currency,
        included_services, excluded_services, meeting_point, itinerary,
        start_dates, categories, languages, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, 'DRAFT')
      RETURNING *`,
      [
        data.guideId,
        data.title,
        data.description,
        data.destination,
        data.images || [],
        data.durationHours,
        data.durationDays || null,
        data.maxParticipants,
        data.price,
        data.currency || 'SAR',
        data.includedServices || [],
        data.excludedServices || [],
        JSON.stringify(data.meetingPoint),
        JSON.stringify(data.itinerary || []),
        data.startDates || [],
        data.categories || [],
        data.languages || [],
      ]
    );
    return mapToTrip(result.rows[0]);
  },

  /**
   * Update trip
   */
  async update(id: string, data: Partial<CreateTripDTO>): Promise<Trip | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.title) { fields.push(`title = $${paramIndex++}`); values.push(data.title); }
    if (data.description) { fields.push(`description = $${paramIndex++}`); values.push(data.description); }
    if (data.destination) { fields.push(`destination = $${paramIndex++}`); values.push(data.destination); }
    if (data.images) { fields.push(`images = $${paramIndex++}`); values.push(data.images); }
    if (data.durationHours) { fields.push(`duration_hours = $${paramIndex++}`); values.push(data.durationHours); }
    if (data.maxParticipants) { fields.push(`max_participants = $${paramIndex++}`); values.push(data.maxParticipants); }
    if (data.price) { fields.push(`price = $${paramIndex++}`); values.push(data.price); }
    if (data.includedServices) { fields.push(`included_services = $${paramIndex++}`); values.push(data.includedServices); }
    if (data.excludedServices) { fields.push(`excluded_services = $${paramIndex++}`); values.push(data.excludedServices); }
    if (data.meetingPoint) { fields.push(`meeting_point = $${paramIndex++}`); values.push(JSON.stringify(data.meetingPoint)); }
    if (data.itinerary) { fields.push(`itinerary = $${paramIndex++}`); values.push(JSON.stringify(data.itinerary)); }
    if (data.startDates) { fields.push(`start_dates = $${paramIndex++}`); values.push(data.startDates); }
    if (data.categories) { fields.push(`categories = $${paramIndex++}`); values.push(data.categories); }
    if (data.languages) { fields.push(`languages = $${paramIndex++}`); values.push(data.languages); }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await query<any>(
      `UPDATE trips SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0] ? mapToTrip(result.rows[0]) : null;
  },

  /**
   * Publish trip
   */
  async publish(id: string): Promise<boolean> {
    const result = await query(
      `UPDATE trips SET status = 'PUBLISHED', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Get all published trips (public)
   */
  async findAllPublished(options: {
    limit?: number;
    offset?: number;
    destination?: string;
    minPrice?: number;
    maxPrice?: number;
    category?: string;
  } = {}): Promise<{ trips: Trip[]; total: number }> {
    const { limit = 20, offset = 0, destination, minPrice, maxPrice, category } = options;
    
    let whereClause = `WHERE t.status = 'PUBLISHED' AND t.is_suspended = false`;
    const params: any[] = [];
    let paramIndex = 1;

    if (destination) {
      whereClause += ` AND LOWER(t.destination) = LOWER($${paramIndex++})`;
      params.push(destination);
    }
    if (minPrice !== undefined) {
      whereClause += ` AND t.price >= $${paramIndex++}`;
      params.push(minPrice);
    }
    if (maxPrice !== undefined) {
      whereClause += ` AND t.price <= $${paramIndex++}`;
      params.push(maxPrice);
    }
    if (category) {
      whereClause += ` AND $${paramIndex++} = ANY(t.categories)`;
      params.push(category);
    }

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM trips t ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await query<any>(
      `SELECT t.*, g.first_name as guide_first_name, g.last_name as guide_last_name,
              g.profile_image as guide_image, g.rating as guide_rating
       FROM trips t
       LEFT JOIN guides g ON t.guide_id = g.id
       ${whereClause}
       ORDER BY t.is_featured DESC, t.rating DESC, t.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    return {
      trips: result.rows.map(mapToTrip),
      total,
    };
  },

  /**
   * Get trips by guide
   */
  async findByGuide(guideId: string): Promise<Trip[]> {
    const result = await query<any>(
      `SELECT * FROM trips WHERE guide_id = $1 ORDER BY created_at DESC`,
      [guideId]
    );
    return result.rows.map(mapToTrip);
  },

  /**
   * Get featured trips
   */
  async findFeatured(limit = 6): Promise<Trip[]> {
    const result = await query<any>(
      `SELECT t.*, g.first_name as guide_first_name, g.last_name as guide_last_name,
              g.profile_image as guide_image, g.rating as guide_rating
       FROM trips t
       LEFT JOIN guides g ON t.guide_id = g.id
       WHERE t.status = 'PUBLISHED' AND t.is_featured = true AND t.is_suspended = false
       ORDER BY t.rating DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows.map(mapToTrip);
  },

  /**
   * Get distinct destinations
   */
  async getDestinations(): Promise<string[]> {
    const result = await query<{ destination: string }>(
      `SELECT DISTINCT destination FROM trips WHERE status = 'PUBLISHED' ORDER BY destination`
    );
    return result.rows.map(r => r.destination);
  },

  /**
   * Delete trip
   */
  async delete(id: string): Promise<boolean> {
    const result = await query(
      `DELETE FROM trips WHERE id = $1`,
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  },
};

/**
 * Map database row to Trip model
 */
function mapToTrip(row: any): Trip {
  return {
    id: row.id,
    guideId: row.guide_id,
    title: row.title,
    description: row.description,
    destination: row.destination,
    images: row.images || [],
    durationHours: row.duration_hours,
    durationDays: row.duration_days,
    maxParticipants: row.max_participants,
    currentParticipants: row.current_participants,
    price: parseFloat(row.price),
    currency: row.currency,
    includedServices: row.included_services || [],
    excludedServices: row.excluded_services || [],
    meetingPoint: row.meeting_point,
    itinerary: row.itinerary || [],
    startDates: row.start_dates || [],
    status: row.status,
    rating: parseFloat(row.rating || 0),
    reviewCount: row.review_count || 0,
    categories: row.categories || [],
    languages: row.languages || [],
    isFeatured: row.is_featured,
    isSuspended: row.is_suspended,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export default tripRepository;

