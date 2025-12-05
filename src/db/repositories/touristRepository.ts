/**
 * Tourist Repository - PostgreSQL Operations
 */

import { query } from '../index';
import { Tourist } from '../../models/Tourist';

export interface CreateTouristDTO {
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  nationality?: string;
  preferredLanguage?: string;
}

export const touristRepository = {
  /**
   * Find tourist by ID
   */
  async findById(id: string): Promise<Tourist | null> {
    const result = await query<any>(
      `SELECT * FROM tourists WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );
    return result.rows[0] ? mapToTourist(result.rows[0]) : null;
  },

  /**
   * Find tourist by email
   */
  async findByEmail(email: string): Promise<Tourist | null> {
    const result = await query<any>(
      `SELECT * FROM tourists WHERE email = $1 AND deleted_at IS NULL`,
      [email]
    );
    return result.rows[0] ? mapToTourist(result.rows[0]) : null;
  },

  /**
   * Create a new tourist
   */
  async create(data: CreateTouristDTO): Promise<Tourist> {
    const result = await query<any>(
      `INSERT INTO tourists (
        email, phone, password, first_name, last_name, 
        nationality, preferred_language, role, is_email_verified, account_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'TOURIST', false, 'active')
      RETURNING *`,
      [
        data.email,
        data.phone,
        data.password,
        data.firstName,
        data.lastName,
        data.nationality || null,
        data.preferredLanguage || 'en',
      ]
    );
    return mapToTourist(result.rows[0]);
  },

  /**
   * Update tourist
   */
  async update(id: string, data: Partial<CreateTouristDTO>): Promise<Tourist | null> {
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
    if (data.nationality) {
      fields.push(`nationality = $${paramIndex++}`);
      values.push(data.nationality);
    }
    if (data.preferredLanguage) {
      fields.push(`preferred_language = $${paramIndex++}`);
      values.push(data.preferredLanguage);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await query<any>(
      `UPDATE tourists SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0] ? mapToTourist(result.rows[0]) : null;
  },

  /**
   * Update password
   */
  async updatePassword(id: string, hashedPassword: string): Promise<boolean> {
    const result = await query(
      `UPDATE tourists SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [hashedPassword, id]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Verify email
   */
  async verifyEmail(id: string): Promise<boolean> {
    const result = await query(
      `UPDATE tourists SET is_email_verified = true, email_verification_token = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Get all tourists (for admin)
   */
  async findAll(limit = 50, offset = 0): Promise<{ tourists: Tourist[]; total: number }> {
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM tourists WHERE deleted_at IS NULL`
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query<any>(
      `SELECT * FROM tourists WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      tourists: result.rows.map(mapToTourist),
      total,
    };
  },

  /**
   * Update wishlist
   */
  async updateWishlist(id: string, tripIds: string[]): Promise<boolean> {
    const result = await query(
      `UPDATE tourists SET wishlist = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [tripIds, id]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Add to wishlist
   */
  async addToWishlist(touristId: string, tripId: string): Promise<boolean> {
    const result = await query(
      `UPDATE tourists SET wishlist = array_append(wishlist, $1::uuid), updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 AND NOT ($1::uuid = ANY(wishlist))`,
      [tripId, touristId]
    );
    return (result.rowCount ?? 0) > 0;
  },

  /**
   * Remove from wishlist
   */
  async removeFromWishlist(touristId: string, tripId: string): Promise<boolean> {
    const result = await query(
      `UPDATE tourists SET wishlist = array_remove(wishlist, $1::uuid), updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [tripId, touristId]
    );
    return (result.rowCount ?? 0) > 0;
  },
};

/**
 * Map database row to Tourist model
 */
function mapToTourist(row: any): Tourist {
  return {
    id: row.id,
    email: row.email,
    phone: row.phone,
    password: row.password,
    role: row.role,
    firstName: row.first_name,
    lastName: row.last_name,
    nationality: row.nationality,
    passportNumber: row.passport_number,
    preferredLanguage: row.preferred_language,
    savedPaymentMethods: row.saved_payment_methods || [],
    wishlist: row.wishlist || [],
    isEmailVerified: row.is_email_verified,
    emailVerificationToken: row.email_verification_token,
    resetPasswordToken: row.reset_password_token,
    resetPasswordExpiry: row.reset_password_expiry ? new Date(row.reset_password_expiry) : undefined,
    accountStatus: row.account_status,
    suspendedAt: row.suspended_at ? new Date(row.suspended_at) : undefined,
    suspendedBy: row.suspended_by,
    suspensionReason: row.suspension_reason,
    deletedAt: row.deleted_at ? new Date(row.deleted_at) : undefined,
    deletedBy: row.deleted_by,
    deletionReason: row.deletion_reason,
    lastActiveAt: row.last_active_at ? new Date(row.last_active_at) : undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export default touristRepository;

