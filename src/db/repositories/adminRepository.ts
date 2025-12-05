/**
 * Admin Repository - PostgreSQL Operations
 */

import { query } from '../index';
import { Admin } from '../../models/Admin';

export const adminRepository = {
  /**
   * Find admin by ID
   */
  async findById(id: string): Promise<Admin | null> {
    const result = await query<any>(
      `SELECT * FROM admins WHERE id = $1 AND is_active = true`,
      [id]
    );
    return result.rows[0] ? mapToAdmin(result.rows[0]) : null;
  },

  /**
   * Find admin by email
   */
  async findByEmail(email: string): Promise<Admin | null> {
    const result = await query<any>(
      `SELECT * FROM admins WHERE email = $1 AND is_active = true`,
      [email]
    );
    return result.rows[0] ? mapToAdmin(result.rows[0]) : null;
  },

  /**
   * Create a new admin
   */
  async create(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role?: string;
  }): Promise<Admin> {
    const result = await query<any>(
      `INSERT INTO admins (email, password_hash, first_name, last_name, role, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING *`,
      [data.email, data.passwordHash, data.firstName, data.lastName, data.role || 'super_admin']
    );
    return mapToAdmin(result.rows[0]);
  },

  /**
   * Update last login
   */
  async updateLastLogin(id: string): Promise<void> {
    await query(
      `UPDATE admins SET last_login_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id]
    );
  },

  /**
   * Get all admins
   */
  async findAll(): Promise<Admin[]> {
    const result = await query<any>(
      `SELECT * FROM admins WHERE is_active = true ORDER BY created_at DESC`
    );
    return result.rows.map(mapToAdmin);
  },

  /**
   * Get dashboard stats
   */
  async getDashboardStats(): Promise<{
    totalTourists: number;
    totalGuides: number;
    totalTrips: number;
    totalBookings: number;
    pendingGuides: number;
    pendingWithdrawals: number;
    totalRevenue: number;
  }> {
    const [tourists, guides, trips, bookings, pendingGuides, pendingWithdrawals, revenue] = await Promise.all([
      query<{ count: string }>(`SELECT COUNT(*) FROM tourists WHERE deleted_at IS NULL`),
      query<{ count: string }>(`SELECT COUNT(*) FROM guides WHERE deleted_at IS NULL`),
      query<{ count: string }>(`SELECT COUNT(*) FROM trips WHERE status = 'PUBLISHED'`),
      query<{ count: string }>(`SELECT COUNT(*) FROM bookings`),
      query<{ count: string }>(`SELECT COUNT(*) FROM guides WHERE verification_status = 'pending'`),
      query<{ count: string }>(`SELECT COUNT(*) FROM withdrawal_requests WHERE status = 'pending'`),
      query<{ sum: string }>(`SELECT COALESCE(SUM(amount), 0) as sum FROM payments WHERE status = 'COMPLETED'`),
    ]);

    return {
      totalTourists: parseInt(tourists.rows[0].count),
      totalGuides: parseInt(guides.rows[0].count),
      totalTrips: parseInt(trips.rows[0].count),
      totalBookings: parseInt(bookings.rows[0].count),
      pendingGuides: parseInt(pendingGuides.rows[0].count),
      pendingWithdrawals: parseInt(pendingWithdrawals.rows[0].count),
      totalRevenue: parseFloat(revenue.rows[0].sum),
    };
  },
};

/**
 * Map database row to Admin model
 */
function mapToAdmin(row: any): Admin {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    firstName: row.first_name,
    lastName: row.last_name,
    role: row.role,
    isActive: row.is_active,
    lastLoginAt: row.last_login_at ? new Date(row.last_login_at) : undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export default adminRepository;

