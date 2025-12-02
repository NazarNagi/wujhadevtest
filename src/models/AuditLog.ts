/**
 * AuditLog Model
 * Represents audit trail entries for admin actions
 */

/**
 * Audit action types
 */
export type AuditAction =
  | 'admin_login'
  | 'admin_logout'
  | 'admin_first_login'
  | 'approve_guide'
  | 'reject_guide'
  | 'request_documents'
  | 'auto_approve_guide'
  | 'suspend_user'
  | 'reactivate_user'
  | 'approve_withdrawal'
  | 'reject_withdrawal'
  | 'process_withdrawal'
  | 'complete_withdrawal'
  | 'auto_approve_withdrawal'
  // Tourist management actions
  | 'suspend_tourist'
  | 'reactivate_tourist'
  | 'delete_tourist'
  // Guide management actions
  | 'suspend_guide'
  | 'reactivate_guide'
  | 'delete_guide'
  // Trip management actions
  | 'suspend_trip'
  | 'reactivate_trip'
  | 'delete_trip'
  | 'feature_trip'
  | 'unfeature_trip'
  // Booking management actions
  | 'cancel_booking'
  | 'process_refund'
  // Review moderation actions
  | 'hide_review'
  | 'unhide_review'
  | 'delete_review'
  | 'dismiss_review_report';

/**
 * Target entity types for audit logs
 */
export type AuditTargetType =
  | 'guide'
  | 'tourist'
  | 'booking'
  | 'trip'
  | 'review'
  | 'payment'
  | 'withdrawal'
  | 'settings'
  | 'admin';

/**
 * Metadata for audit log entries
 */
export interface AuditLogMetadata {
  /** IP address of the request */
  ipAddress?: string;
  /** User agent string */
  userAgent?: string;
}

/**
 * AuditLog entity
 */
export interface AuditLog {
  /** Unique identifier */
  id: string;
  /** Admin ID who performed the action, or 'SYSTEM' for automated actions */
  adminId: string | 'SYSTEM';
  /** Admin email (for reference) */
  adminEmail?: string;
  /** Action performed */
  action: AuditAction;
  /** Type of target entity */
  targetType: AuditTargetType;
  /** ID of the target entity */
  targetId: string;
  /** Previous value before the change */
  previousValue?: unknown;
  /** New value after the change */
  newValue?: unknown;
  /** Reason for the action */
  reason?: string;
  /** Additional metadata */
  metadata?: AuditLogMetadata;
  /** Timestamp when the action was performed */
  timestamp: Date;
}

/**
 * DTO for creating an audit log entry
 */
export interface CreateAuditLogDTO {
  /** Admin ID who performed the action */
  adminId: string | 'SYSTEM';
  /** Admin email (for reference) */
  adminEmail?: string;
  /** Action performed */
  action: AuditAction;
  /** Type of target entity */
  targetType: AuditTargetType;
  /** ID of the target entity */
  targetId: string;
  /** Previous value before the change */
  previousValue?: unknown;
  /** New value after the change */
  newValue?: unknown;
  /** Reason for the action */
  reason?: string;
  /** Additional metadata */
  metadata?: AuditLogMetadata;
}

/**
 * Filters for querying audit logs
 */
export interface AuditLogFilters {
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
  /** Page number for pagination */
  page?: number;
  /** Items per page */
  limit?: number;
}
