/**
 * Tourist Management Service
 * Handles admin operations for managing tourist accounts
 */

import { Tourist, TouristAccountStatus } from '../../models/Tourist';
import { Booking } from '../../models/Booking';
import {
  TouristListItem,
  TouristDetails,
  TouristStats,
  TouristFilters,
} from '../../types/dto/admin/touristManagement';
import { PaginatedResult } from '../../types/dto';
import {
  getMockTourists,
  getMockTouristById,
  updateMockTourist,
} from '../../repositories/mockData/tourists';
import { adminRepository } from '../../db/repositories';
import { getMockBookingsByTourist } from '../../repositories/mockData/bookings';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { NotificationType } from '../../types/enums';
import { generateId } from '../../utils/generators';

/**
 * Custom error class for tourist management errors
 */
export class TouristManagementError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'TouristManagementError';
  }
}

/**
 * Verify admin exists and is active
 */
async function verifyAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new TouristManagementError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new TouristManagementError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }
}

/**
 * Map tourist to list item format
 */
function mapTouristToListItem(tourist: Tourist): TouristListItem {
  const bookings = getMockBookingsByTourist(tourist.id);
  return {
    id: tourist.id,
    firstName: tourist.firstName,
    lastName: tourist.lastName,
    email: tourist.email,
    phone: tourist.phone,
    nationality: tourist.nationality,
    accountStatus: tourist.accountStatus || 'active',
    isEmailVerified: tourist.isEmailVerified,
    createdAt: tourist.createdAt,
    lastActiveAt: tourist.lastActiveAt,
    totalBookings: bookings.length,
  };
}

/**
 * Map tourist to detailed format
 */
function mapTouristToDetails(tourist: Tourist): TouristDetails {
  const base = mapTouristToListItem(tourist);
  return {
    ...base,
    preferredLanguage: tourist.preferredLanguage,
    passportNumber: tourist.passportNumber,
    wishlistCount: tourist.wishlist.length,
    savedPaymentMethodsCount: tourist.savedPaymentMethods.length,
    updatedAt: tourist.updatedAt,
    suspendedAt: tourist.suspendedAt,
    suspendedBy: tourist.suspendedBy,
    suspensionReason: tourist.suspensionReason,
    deletedAt: tourist.deletedAt,
    deletedBy: tourist.deletedBy,
    deletionReason: tourist.deletionReason,
  };
}

/**
 * Get tourists with optional filters
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Paginated list of tourists
 */
export async function getTourists(
  adminId: string,
  filters?: TouristFilters
): Promise<PaginatedResult<TouristListItem>> {
  await verifyAdmin(adminId);

  let tourists = getMockTourists();

  // Apply filters
  if (filters?.status) {
    tourists = tourists.filter((t) => (t.accountStatus || 'active') === filters.status);
  }

  if (filters?.isEmailVerified !== undefined) {
    tourists = tourists.filter((t) => t.isEmailVerified === filters.isEmailVerified);
  }

  if (filters?.nationality) {
    tourists = tourists.filter((t) => t.nationality === filters.nationality);
  }

  if (filters?.search) {
    const search = filters.search.toLowerCase();
    tourists = tourists.filter(
      (t) =>
        t.firstName.toLowerCase().includes(search) ||
        t.lastName.toLowerCase().includes(search) ||
        t.email.toLowerCase().includes(search)
    );
  }

  // Map to list items
  let items = tourists.map(mapTouristToListItem);

  // Sort
  const sortBy = filters?.sortBy || 'createdAt';
  const order = filters?.order || 'desc';

  items.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'createdAt') {
      comparison = a.createdAt.getTime() - b.createdAt.getTime();
    } else if (sortBy === 'name') {
      comparison = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
    } else if (sortBy === 'lastActiveAt') {
      const aTime = a.lastActiveAt?.getTime() || 0;
      const bTime = b.lastActiveAt?.getTime() || 0;
      comparison = aTime - bTime;
    }
    return order === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginatedItems = items.slice(start, start + limit);

  return {
    data: paginatedItems,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Get detailed tourist information
 * @param adminId - Admin ID performing the request
 * @param touristId - Tourist ID to get details for
 * @returns Tourist details
 */
export async function getTouristDetails(
  adminId: string,
  touristId: string
): Promise<TouristDetails> {
  await verifyAdmin(adminId);

  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new TouristManagementError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  return mapTouristToDetails(tourist);
}

/**
 * Suspend a tourist account
 * @param adminId - Admin ID performing the action
 * @param touristId - Tourist ID to suspend
 * @param reason - Reason for suspension
 * @returns Updated tourist
 */
export async function suspendTourist(
  adminId: string,
  touristId: string,
  reason: string
): Promise<Tourist> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new TouristManagementError('Suspension reason is required', 'REASON_REQUIRED');
  }

  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new TouristManagementError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  if (tourist.accountStatus === 'suspended') {
    throw new TouristManagementError('Tourist is already suspended', 'ALREADY_SUSPENDED');
  }

  if (tourist.accountStatus === 'deleted') {
    throw new TouristManagementError('Cannot suspend a deleted account', 'ACCOUNT_DELETED');
  }

  const now = new Date();
  const previousStatus = tourist.accountStatus || 'active';

  const updatedTourist = updateMockTourist(touristId, {
    accountStatus: 'suspended',
    suspendedAt: now,
    suspendedBy: adminId,
    suspensionReason: reason,
  });

  if (!updatedTourist) {
    throw new TouristManagementError('Failed to update tourist', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'suspend_tourist',
    targetType: 'tourist',
    targetId: touristId,
    previousValue: { accountStatus: previousStatus },
    newValue: { accountStatus: 'suspended', suspensionReason: reason },
    reason,
  });

  // Send notification to tourist
  addMockNotification({
    id: generateId(),
    userId: touristId,
    type: NotificationType.ACCOUNT_SUSPENDED,
    title: 'Account Suspended',
    message: `Your account has been suspended. Reason: ${reason}`,
    data: { reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Tourist ${touristId} suspended by admin ${adminId}`);

  return updatedTourist;
}

/**
 * Reactivate a suspended tourist account
 * @param adminId - Admin ID performing the action
 * @param touristId - Tourist ID to reactivate
 * @param notes - Optional notes
 * @returns Updated tourist
 */
export async function reactivateTourist(
  adminId: string,
  touristId: string,
  notes?: string
): Promise<Tourist> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new TouristManagementError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  if (tourist.accountStatus !== 'suspended') {
    throw new TouristManagementError('Tourist is not suspended', 'NOT_SUSPENDED');
  }

  const now = new Date();

  const updatedTourist = updateMockTourist(touristId, {
    accountStatus: 'active',
    suspendedAt: undefined,
    suspendedBy: undefined,
    suspensionReason: undefined,
  });

  if (!updatedTourist) {
    throw new TouristManagementError('Failed to update tourist', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'reactivate_tourist',
    targetType: 'tourist',
    targetId: touristId,
    previousValue: { accountStatus: 'suspended' },
    newValue: { accountStatus: 'active' },
    reason: notes,
  });

  // Send notification to tourist
  addMockNotification({
    id: generateId(),
    userId: touristId,
    type: NotificationType.ACCOUNT_REACTIVATED,
    title: 'Account Reactivated',
    message: 'Your account has been reactivated. You can now access all features.',
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Tourist ${touristId} reactivated by admin ${adminId}`);

  return updatedTourist;
}

/**
 * Delete a tourist account (soft delete)
 * @param adminId - Admin ID performing the action
 * @param touristId - Tourist ID to delete
 * @param reason - Reason for deletion
 */
export async function deleteTouristAccount(
  adminId: string,
  touristId: string,
  reason: string
): Promise<void> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new TouristManagementError('Deletion reason is required', 'REASON_REQUIRED');
  }

  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new TouristManagementError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  if (tourist.accountStatus === 'deleted') {
    throw new TouristManagementError('Tourist is already deleted', 'ALREADY_DELETED');
  }

  const now = new Date();
  const previousStatus = tourist.accountStatus || 'active';

  const updatedTourist = updateMockTourist(touristId, {
    accountStatus: 'deleted',
    deletedAt: now,
    deletedBy: adminId,
    deletionReason: reason,
  });

  if (!updatedTourist) {
    throw new TouristManagementError('Failed to update tourist', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'delete_tourist',
    targetType: 'tourist',
    targetId: touristId,
    previousValue: { accountStatus: previousStatus },
    newValue: { accountStatus: 'deleted', deletionReason: reason },
    reason,
  });

  // Send notification to tourist
  addMockNotification({
    id: generateId(),
    userId: touristId,
    type: NotificationType.ACCOUNT_DELETED,
    title: 'Account Deleted',
    message: `Your account has been deleted. Reason: ${reason}`,
    data: { reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Tourist ${touristId} deleted by admin ${adminId}`);
}

/**
 * Get tourist booking history
 * @param adminId - Admin ID performing the request
 * @param touristId - Tourist ID
 * @returns Array of bookings
 */
export async function getTouristBookingHistory(
  adminId: string,
  touristId: string
): Promise<Booking[]> {
  await verifyAdmin(adminId);

  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new TouristManagementError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  return getMockBookingsByTourist(touristId);
}

/**
 * Get tourist statistics
 * @param adminId - Admin ID performing the request
 * @returns Tourist statistics
 */
export async function getTouristStats(adminId: string): Promise<TouristStats> {
  await verifyAdmin(adminId);

  const tourists = getMockTourists();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const total = tourists.length;
  const active = tourists.filter((t) => (t.accountStatus || 'active') === 'active').length;
  const suspended = tourists.filter((t) => t.accountStatus === 'suspended').length;
  const deleted = tourists.filter((t) => t.accountStatus === 'deleted').length;

  const registeredToday = tourists.filter((t) => t.createdAt >= todayStart).length;
  const registeredThisWeek = tourists.filter((t) => t.createdAt >= weekAgo).length;
  const registeredThisMonth = tourists.filter((t) => t.createdAt >= monthAgo).length;

  const emailVerified = tourists.filter((t) => t.isEmailVerified).length;

  return {
    total,
    active,
    suspended,
    deleted,
    registeredToday,
    registeredThisWeek,
    registeredThisMonth,
    emailVerified,
  };
}
