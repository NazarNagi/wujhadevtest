import { AuditLog, AuditLogFilters, CreateAuditLogDTO } from '../../models/AuditLog';
import { generateId } from '../../utils/generators';
import { PAGINATION } from '../../config/constants';

/**
 * Mock audit logs storage
 */
export let mockAuditLogs: AuditLog[] = [];

/**
 * Get all mock audit logs
 */
export function getMockAuditLogs(): AuditLog[] {
  return [...mockAuditLogs];
}

/**
 * Get an audit log by ID
 */
export function getMockAuditLogById(id: string): AuditLog | undefined {
  return mockAuditLogs.find((log) => log.id === id);
}

/**
 * Add a new audit log entry
 */
export function addMockAuditLog(data: CreateAuditLogDTO): AuditLog {
  const auditLog: AuditLog = {
    id: generateId(),
    ...data,
    timestamp: new Date(),
  };
  mockAuditLogs.push(auditLog);
  return auditLog;
}

/**
 * Get audit logs with filters and pagination
 */
export function getMockAuditLogsFiltered(filters: AuditLogFilters): {
  data: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} {
  let filtered = [...mockAuditLogs];

  // Apply filters
  if (filters.adminId) {
    filtered = filtered.filter((log) => log.adminId === filters.adminId);
  }
  if (filters.action) {
    filtered = filtered.filter((log) => log.action === filters.action);
  }
  if (filters.targetType) {
    filtered = filtered.filter((log) => log.targetType === filters.targetType);
  }
  if (filters.targetId) {
    filtered = filtered.filter((log) => log.targetId === filters.targetId);
  }
  if (filters.fromDate) {
    filtered = filtered.filter((log) => log.timestamp >= filters.fromDate!);
  }
  if (filters.toDate) {
    filtered = filtered.filter((log) => log.timestamp <= filters.toDate!);
  }

  // Sort by timestamp descending (most recent first)
  filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  // Pagination
  const page = filters.page || PAGINATION.DEFAULT_PAGE;
  const limit = filters.limit || PAGINATION.DEFAULT_LIMIT;
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const data = filtered.slice(startIndex, startIndex + limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Get audit logs for a specific entity
 */
export function getMockAuditLogsForEntity(
  targetType: string,
  targetId: string
): AuditLog[] {
  return mockAuditLogs
    .filter((log) => log.targetType === targetType && log.targetId === targetId)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

/**
 * Reset mock audit logs (for testing)
 */
export function resetMockAuditLogs(): void {
  mockAuditLogs = [];
}
