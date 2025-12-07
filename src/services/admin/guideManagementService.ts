/**
 * Guide Management Service
 * Handles admin operations for managing guide accounts beyond approval
 */

import { Guide, GuideAccountStatus } from '../../models/Guide';
import {
  GuideListItem,
  AdminGuideDetails,
  GuidePerformance,
  GuideStats,
  GuideManagementFilters,
} from '../../types/dto/admin/guideManagement';
import { PaginatedResult } from '../../types/dto';
import {
  getMockGuides,
  getMockGuideById,
  updateMockGuide,
} from '../../repositories/mockData/guides';
import { adminRepository } from '../../db/repositories';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { getMockBookings } from '../../repositories/mockData/bookings';
import { getMockReviewsByGuide } from '../../repositories/mockData/stores';
import { NotificationType, BookingStatus } from '../../types/enums';
import { generateId } from '../../utils/generators';
import { VerificationStatus } from '../../models/Guide';

/**
 * Custom error class for guide management errors
 */
export class GuideManagementError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'GuideManagementError';
  }
}

/**
 * Verify admin exists and is active
 */
async function verifyAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new GuideManagementError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new GuideManagementError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }
}

/**
 * Map guide to list item format
 */
function mapGuideToListItem(guide: Guide): GuideListItem {
  return {
    id: guide.id,
    firstName: guide.firstName,
    lastName: guide.lastName,
    email: guide.email,
    phone: guide.phone,
    accountStatus: guide.accountStatus || 'active',
    verificationStatus: guide.verificationStatus,
    isVerified: guide.isVerified,
    rating: guide.rating,
    completedTours: guide.completedTours,
    createdAt: guide.createdAt,
  };
}

/**
 * Map guide to detailed format
 */
function mapGuideToDetails(guide: Guide): AdminGuideDetails {
  const base = mapGuideToListItem(guide);
  return {
    ...base,
    bio: guide.bio,
    languages: guide.languages,
    specialties: guide.specialties,
    hourlyRate: guide.hourlyRate,
    reviewCount: guide.reviewCount,
    profileImage: guide.profileImage,
    iban: guide.iban,
    isEmailVerified: guide.isEmailVerified,
    updatedAt: guide.updatedAt,
    suspendedAt: guide.suspendedAt,
    suspendedBy: guide.suspendedBy,
    suspensionReason: guide.suspensionReason,
    deletedAt: guide.deletedAt,
    deletedBy: guide.deletedBy,
    deletionReason: guide.deletionReason,
  };
}

/**
 * Get guides with optional filters
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Paginated list of guides
 */
export async function getGuides(
  adminId: string,
  filters?: GuideManagementFilters
): Promise<PaginatedResult<GuideListItem>> {
  await verifyAdmin(adminId);

  let guides = getMockGuides();

  // Apply filters
  if (filters?.status) {
    guides = guides.filter((g) => (g.accountStatus || 'active') === filters.status);
  }

  if (filters?.verificationStatus) {
    guides = guides.filter((g) => g.verificationStatus === filters.verificationStatus);
  }

  if (filters?.isVerified !== undefined) {
    guides = guides.filter((g) => g.isVerified === filters.isVerified);
  }

  if (filters?.minRating !== undefined) {
    guides = guides.filter((g) => g.rating >= filters.minRating!);
  }

  if (filters?.search) {
    const search = filters.search.toLowerCase();
    guides = guides.filter(
      (g) =>
        g.firstName.toLowerCase().includes(search) ||
        g.lastName.toLowerCase().includes(search) ||
        g.email.toLowerCase().includes(search)
    );
  }

  // Map to list items
  let items = guides.map(mapGuideToListItem);

  // Sort
  const sortBy = filters?.sortBy || 'createdAt';
  const order = filters?.order || 'desc';

  items.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'createdAt') {
      comparison = a.createdAt.getTime() - b.createdAt.getTime();
    } else if (sortBy === 'name') {
      comparison = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
    } else if (sortBy === 'rating') {
      comparison = a.rating - b.rating;
    } else if (sortBy === 'completedTours') {
      comparison = a.completedTours - b.completedTours;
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
 * Get detailed guide information
 * @param adminId - Admin ID performing the request
 * @param guideId - Guide ID to get details for
 * @returns Guide details
 */
export async function getGuideDetails(
  adminId: string,
  guideId: string
): Promise<AdminGuideDetails> {
  await verifyAdmin(adminId);

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  return mapGuideToDetails(guide);
}

/**
 * Suspend a guide account
 * @param adminId - Admin ID performing the action
 * @param guideId - Guide ID to suspend
 * @param reason - Reason for suspension
 * @returns Updated guide
 */
export async function suspendGuide(
  adminId: string,
  guideId: string,
  reason: string
): Promise<Guide> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new GuideManagementError('Suspension reason is required', 'REASON_REQUIRED');
  }

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  if (guide.accountStatus === 'suspended') {
    throw new GuideManagementError('Guide is already suspended', 'ALREADY_SUSPENDED');
  }

  if (guide.accountStatus === 'deleted') {
    throw new GuideManagementError('Cannot suspend a deleted account', 'ACCOUNT_DELETED');
  }

  const now = new Date();
  const previousStatus = guide.accountStatus || 'active';

  const updatedGuide = updateMockGuide(guideId, {
    accountStatus: 'suspended',
    suspendedAt: now,
    suspendedBy: adminId,
    suspensionReason: reason,
  });

  if (!updatedGuide) {
    throw new GuideManagementError('Failed to update guide', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'suspend_guide',
    targetType: 'guide',
    targetId: guideId,
    previousValue: { accountStatus: previousStatus },
    newValue: { accountStatus: 'suspended', suspensionReason: reason },
    reason,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: guideId,
    type: NotificationType.ACCOUNT_SUSPENDED,
    title: 'Account Suspended',
    message: `Your guide account has been suspended. Reason: ${reason}`,
    data: { reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Guide ${guideId} suspended by admin ${adminId}`);

  return updatedGuide;
}

/**
 * Reactivate a suspended guide account
 * @param adminId - Admin ID performing the action
 * @param guideId - Guide ID to reactivate
 * @param notes - Optional notes
 * @returns Updated guide
 */
export async function reactivateGuide(
  adminId: string,
  guideId: string,
  notes?: string
): Promise<Guide> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  if (guide.accountStatus !== 'suspended') {
    throw new GuideManagementError('Guide is not suspended', 'NOT_SUSPENDED');
  }

  const now = new Date();

  const updatedGuide = updateMockGuide(guideId, {
    accountStatus: 'active',
    suspendedAt: undefined,
    suspendedBy: undefined,
    suspensionReason: undefined,
  });

  if (!updatedGuide) {
    throw new GuideManagementError('Failed to update guide', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'reactivate_guide',
    targetType: 'guide',
    targetId: guideId,
    previousValue: { accountStatus: 'suspended' },
    newValue: { accountStatus: 'active' },
    reason: notes,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: guideId,
    type: NotificationType.ACCOUNT_REACTIVATED,
    title: 'Account Reactivated',
    message: 'Your guide account has been reactivated. You can now create and manage trips.',
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Guide ${guideId} reactivated by admin ${adminId}`);

  return updatedGuide;
}

/**
 * Delete a guide account (soft delete)
 * @param adminId - Admin ID performing the action
 * @param guideId - Guide ID to delete
 * @param reason - Reason for deletion
 */
export async function deleteGuideAccount(
  adminId: string,
  guideId: string,
  reason: string
): Promise<void> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new GuideManagementError('Deletion reason is required', 'REASON_REQUIRED');
  }

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  if (guide.accountStatus === 'deleted') {
    throw new GuideManagementError('Guide is already deleted', 'ALREADY_DELETED');
  }

  const now = new Date();
  const previousStatus = guide.accountStatus || 'active';

  const updatedGuide = updateMockGuide(guideId, {
    accountStatus: 'deleted',
    deletedAt: now,
    deletedBy: adminId,
    deletionReason: reason,
  });

  if (!updatedGuide) {
    throw new GuideManagementError('Failed to update guide', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'delete_guide',
    targetType: 'guide',
    targetId: guideId,
    previousValue: { accountStatus: previousStatus },
    newValue: { accountStatus: 'deleted', deletionReason: reason },
    reason,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: guideId,
    type: NotificationType.ACCOUNT_DELETED,
    title: 'Account Deleted',
    message: `Your guide account has been deleted. Reason: ${reason}`,
    data: { reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Guide ${guideId} deleted by admin ${adminId}`);
}

/**
 * Get guide performance metrics
 * @param adminId - Admin ID performing the request
 * @param guideId - Guide ID
 * @returns Guide performance metrics
 */
export async function getGuidePerformance(
  adminId: string,
  guideId: string
): Promise<GuidePerformance> {
  await verifyAdmin(adminId);

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const bookings = getMockBookings().filter((b) => b.guideId === guideId);
  const reviews = getMockReviewsByGuide(guideId);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const totalBookings = bookings.length;
  const completedBookings = bookings.filter((b) => b.status === BookingStatus.COMPLETED);
  const cancelledBookings = bookings.filter((b) => b.status === BookingStatus.CANCELLED);

  // Calculate earnings (simplified)
  const totalEarnings = completedBookings.reduce((sum, b) => sum + b.totalPrice * 0.85, 0); // 85% to guide
  const earningsThisMonth = completedBookings
    .filter((b) => b.bookingDate >= monthStart)
    .reduce((sum, b) => sum + b.totalPrice * 0.85, 0);

  // Calculate average rating
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return {
    guideId,
    totalTours: guide.completedTours,
    totalBookings,
    cancelledBookings: cancelledBookings.length,
    averageRating,
    totalReviews: reviews.length,
    totalEarnings,
    earningsThisMonth,
    responseRate: 95, // Mock value
    averageResponseTime: 2, // Mock value in hours
  };
}

/**
 * Get guide statistics
 * @param adminId - Admin ID performing the request
 * @returns Guide statistics
 */
export async function getGuideStats(adminId: string): Promise<GuideStats> {
  await verifyAdmin(adminId);

  const guides = getMockGuides();
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const total = guides.length;
  const active = guides.filter((g) => (g.accountStatus || 'active') === 'active').length;
  const suspended = guides.filter((g) => g.accountStatus === 'suspended').length;
  const deleted = guides.filter((g) => g.accountStatus === 'deleted').length;
  const verified = guides.filter((g) => g.isVerified).length;
  const pendingVerification = guides.filter(
    (g) =>
      g.verificationStatus === VerificationStatus.PENDING ||
      g.verificationStatus === VerificationStatus.PENDING_VERIFICATION ||
      g.verificationStatus === VerificationStatus.SUBMITTED
  ).length;
  const registeredThisMonth = guides.filter((g) => g.createdAt >= monthAgo).length;

  // Calculate average rating
  const verifiedGuides = guides.filter((g) => g.isVerified && g.rating > 0);
  const averageRating = verifiedGuides.length > 0
    ? verifiedGuides.reduce((sum, g) => sum + g.rating, 0) / verifiedGuides.length
    : 0;

  return {
    total,
    active,
    suspended,
    deleted,
    verified,
    pendingVerification,
    registeredThisMonth,
    averageRating,
  };
}
