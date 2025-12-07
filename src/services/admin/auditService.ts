/**
 * Audit Service
 * Handles audit logging for admin actions
 */

import { AuditLog, CreateAuditLogDTO, AuditLogFilters } from '../../models/AuditLog';
import { PaginatedResult } from '../../types/dto';
import {
  addMockAuditLog,
  getMockAuditLogsFiltered,
  getMockAuditLogsForEntity,
} from '../../repositories/mockData/auditLogs';
import {
  isAuditLoggingActive as isAuditLoggingActiveStore,
  activateAuditLogging as activateAuditLoggingStore,
} from '../../repositories/mockData/admins';
import { adminRepository } from '../../db/repositories';

/**
 * Custom error class for audit errors
 */
export class AuditError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'AuditError';
  }
}

/**
 * Create an audit log entry
 * @param data - Audit log data
 * @returns Created audit log
 */
export async function createAuditLog(data: CreateAuditLogDTO): Promise<AuditLog> {
  const auditLog = addMockAuditLog(data);

  console.log(
    `[AUDIT] ${data.adminId} performed ${data.action} on ${data.targetType}:${data.targetId}`
  );

  return auditLog;
}

/**
 * Get audit logs with filters
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Paginated audit logs
 */
export async function getAuditLogs(
  adminId: string,
  filters?: AuditLogFilters
): Promise<PaginatedResult<AuditLog>> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new AuditError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new AuditError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }

  const result = getMockAuditLogsFiltered(filters || {});

  return {
    data: result.data,
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  };
}

/**
 * Get audit logs for a specific entity
 * @param adminId - Admin ID performing the request
 * @param targetType - Type of target entity
 * @param targetId - ID of target entity
 * @returns Array of audit logs for the entity
 */
export async function getEntityAuditHistory(
  adminId: string,
  targetType: string,
  targetId: string
): Promise<AuditLog[]> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new AuditError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new AuditError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }

  return getMockAuditLogsForEntity(targetType, targetId);
}

/**
 * Check if audit logging is active
 * @returns boolean indicating if audit logging is active
 */
export async function isAuditLoggingActive(): Promise<boolean> {
  return isAuditLoggingActiveStore();
}

/**
 * Activate audit logging (called on first admin login)
 * @param adminId - Admin ID performing the activation
 */
export async function activateAuditLogging(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new AuditError('Admin not found', 'ADMIN_NOT_FOUND');
  }

  activateAuditLoggingStore();

  // Log activation
  await createAuditLog({
    adminId: admin.id,
    adminEmail: admin.email,
    action: 'admin_first_login',
    targetType: 'admin',
    targetId: admin.id,
    newValue: { activatedAuditLogging: true },
  });

  console.log(`[AUDIT] Audit logging activated by admin ${adminId}`);
}
