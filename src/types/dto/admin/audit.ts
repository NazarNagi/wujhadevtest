/**
 * Audit DTOs
 */

import { AuditAction, AuditTargetType, AuditLogMetadata } from '../../../models/AuditLog';

/**
 * Audit log entry for display
 */
export interface AuditLogEntry {
  /** Unique identifier */
  id: string;
  /** Admin ID who performed the action */
  adminId: string | 'SYSTEM';
  /** Admin email */
  adminEmail?: string;
  /** Action performed */
  action: AuditAction;
  /** Type of target entity */
  targetType: AuditTargetType;
  /** ID of the target entity */
  targetId: string;
  /** Previous value (JSON stringified for display) */
  previousValue?: string;
  /** New value (JSON stringified for display) */
  newValue?: string;
  /** Reason for the action */
  reason?: string;
  /** Request metadata */
  metadata?: AuditLogMetadata;
  /** Timestamp */
  timestamp: Date;
}

/**
 * Audit log filters for querying
 */
export interface AuditLogQueryFilters {
  /** Filter by admin ID */
  adminId?: string;
  /** Filter by action type */
  action?: AuditAction;
  /** Filter by target type */
  targetType?: AuditTargetType;
  /** Filter by target ID */
  targetId?: string;
  /** Filter from date */
  fromDate?: Date;
  /** Filter to date */
  toDate?: Date;
  /** Page number */
  page?: number;
  /** Items per page */
  limit?: number;
}

// Re-export types from model for convenience
export type { AuditAction, AuditTargetType, AuditLogMetadata, CreateAuditLogDTO } from '../../../models/AuditLog';
