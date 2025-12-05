/**
 * Guide Repository - PostgreSQL Operations
 */

import { query } from '../index';
import { Guide } from '../../models/Guide';

export interface CreateGuideDTO {
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  bio: string;
  languages: string[];
  specialties: string[];
  hourlyRate: number;
}

export const guideRepository = {
  /**
   * Find guide by ID
   */
  async findById(id: string): Promise<Guide | null> {
    const result = await query<any>(
      `SELECT * FROM guides WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );
    return result.rows[0] ? mapToGuide(result.rows[0]) : null;
  },

  /**
   * Find guide by email
   */
  async findByEmail(email: string): Promise<Guide | null> {
    const result = await query<any>(
      `SELECT * FROM guides WHERE email = $1 AND deleted_at IS NULL`,
      [email]
    );
    return result.rows[0] ? mapToGuide(result.rows[0]) : null;
  },

  /**
   * Create a new guide
   */
  async create(data: CreateGuideDTO): Promise<Guide> {
    const result = await query<any>(
      `INSERT INTO guides (
        email, phone, password, first_name, last_name, bio,
        languages, specialties, hourly_rate, role, 
        is_verified, verification_status, is_email_verified, account_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'GUIDE', false, 'pending', false, 'active')
      RETURNING *`,
      [
        data.email,
        data.phone,
        data.password,
        data.firstName,
        data.lastName,
        data.bio,
        data.languages,
        data.specialties,
        data.hourlyRate,
      ]
    );
    return mapToGuide(result.rows[0]);
  },

  /**
   * Update guide
   */
  async update(id: string, data: Partial<CreateGuideDTO>): Promise<Guide | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.firstName) {
      fields.push(`first_name = $${paramIndex++}`);
      values.push(data.firstName);
    }
    if (data.lastName) {
      fields.push(`last_name = $${paramIndex++}`);
      values.push(data.lastName);
    }
    if (data.phone) {
      fields.push(`phone = $${paramIndex++}`);
      values.push(data.phone);
    }
    if (data.bio) {
      fields.push(`bio = $${paramIndex++}`);
      values.push(data.bio);
    }
    if (data.languages) {
      fields.push(`languages = $${paramIndex++}`);
      values.push(data.languages);
    }
    if (data.specialties) {
      fields.push(`specialties = $${paramIndex++}`);
      values.push(data.specialties);
    }
    if (data.hourlyRate) {
      fields.push(`hourly_rate = $${paramIndex++}`);
      values.push(data.hourlyRate);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await query<any>(
      `UPDATE guides SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0] ? mapToGuide(result.rows[0]) : null;
  },

  /**
   * Get all guides (public - only verified)
   */
  async findAllVerified(limit = 50, offset = 0): Promise<{ guides: Guide[]; total: number }> {
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM guides WHERE deleted_at IS NULL AND is_verified = true AND account_status = 'active'`
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query<any>(
      `SELECT * FROM guides WHERE deleted_at IS NULL AND is_verified = true AND account_status = 'active' 
       ORDER BY rating DESC, completed_tours DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      guides: result.rows.map(mapToGuide),
      total,
    };
  },

  /**
   * Get all guides (admin)
   */
  async findAll(limit = 50, offset = 0): Promise<{ guides: Guide[]; total: number }> {
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM guides WHERE deleted_at IS NULL`
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query<any>(
      `SELECT * FROM guides WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      guides: result.rows.map(mapToGuide),
      total,
    };
  },

  /**
   * Get pending guides (for admin approval)
   */
  async findPending(): Promise<Guide[]> {
    const result = await query<any>(
      `SELECT * FROM guides WHERE verification_status = 'pending' AND deleted_at IS NULL ORDER BY created_at ASC`
    );
    return result.rows.map(mapToGuide);
  },

  /**
   * Approve guide
   */
  async approve(id: string, adminId: string): Promise<boolean> {
    const result = await query(
      `UPDATE guides SET 
        is_verified = true, 
        verification_status = 'verified',
        verification_processed_at = CURRENT_TIMESTAMP,
        verification_processed_by = $2,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [id, adminId]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Reject guide
   */
  async reject(id: string, adminId: string, reason: string): Promise<boolean> {
    const result = await query(
      `UPDATE guides SET 
        verification_status = 'rejected',
        rejection_reason = $3,
        verification_processed_at = CURRENT_TIMESTAMP,
        verification_processed_by = $2,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [id, adminId, reason]
    );
    return (result.rowCount ?? 0) > 0;
  },
};

/**
 * Map database row to Guide model
 */
function mapToGuide(row: any): Guide {
  return {
    id: row.id,
    email: row.email,
    phone: row.phone,
    password: row.password,
    role: row.role,
    firstName: row.first_name,
    lastName: row.last_name,
    bio: row.bio,
    profileImage: row.profile_image,
    coverImage: row.cover_image,
    languages: row.languages || [],
    specialties: row.specialties || [],
    hourlyRate: parseFloat(row.hourly_rate),
    rating: parseFloat(row.rating),
    completedTours: row.completed_tours,
    reviewCount: row.review_count,
    socialLinks: row.social_links,
    isVerified: row.is_verified,
    verificationStatus: row.verification_status,
    verificationDocuments: row.verification_documents,
    verificationSubmittedAt: row.verification_submitted_at ? new Date(row.verification_submitted_at) : undefined,
    verificationProcessedAt: row.verification_processed_at ? new Date(row.verification_processed_at) : undefined,
    verificationProcessedBy: row.verification_processed_by,
    rejectionReason: row.rejection_reason,
    iban: row.iban,
    availableHours: row.available_hours || {},
    isEmailVerified: row.is_email_verified,
    accountStatus: row.account_status,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export default guideRepository;

