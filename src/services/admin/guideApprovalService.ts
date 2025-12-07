/**
 * Guide Approval Service
 * Handles guide application review, approval, rejection, and document requests
 */

import { Guide, VerificationStatus } from '../../models/Guide';
import {
  GuideApplication,
  GuideApplicationDetails,
  GuideApplicationFilters,
  RequestDocumentsDTO,
  ApprovalStats,
} from '../../types/dto/admin/guideApproval';
import {
  getMockGuides,
  getMockGuideById,
  updateMockGuide,
} from '../../repositories/mockData/guides';
import { adminRepository } from '../../db/repositories';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { NotificationType } from '../../types/enums';
import { ADMIN_CONFIG } from '../../config/constants';
import { generateId } from '../../utils/generators';

/**
 * Custom error class for guide approval errors
 */
export class GuideApprovalError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'GuideApprovalError';
  }
}

/**
 * Calculate auto-approval date based on registration date
 */
function calculateAutoApprovalDate(registrationDate: Date): Date {
  const autoApprovalDate = new Date(registrationDate);
  autoApprovalDate.setDate(autoApprovalDate.getDate() + ADMIN_CONFIG.AUTO_APPROVAL_DAYS);
  return autoApprovalDate;
}

/**
 * Calculate days until auto-approval
 */
function calculateDaysUntilAutoApproval(autoApprovalDate: Date): number {
  const now = new Date();
  const diff = autoApprovalDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

/**
 * Map guide to application format
 */
function mapGuideToApplication(guide: Guide): GuideApplication {
  const submittedAt = guide.verificationSubmittedAt || guide.createdAt;
  const autoApprovalDate = guide.autoApprovalEligibleAt || calculateAutoApprovalDate(guide.createdAt);

  return {
    id: `app-${guide.id}`,
    guideId: guide.id,
    firstName: guide.firstName,
    lastName: guide.lastName,
    email: guide.email,
    phone: guide.phone,
    bio: guide.bio,
    languages: guide.languages,
    specialties: guide.specialties,
    submittedAt,
    status: guide.verificationStatus,
    verificationDocuments: guide.verificationDocuments || [],
    autoApprovalDate,
    daysUntilAutoApproval: calculateDaysUntilAutoApproval(autoApprovalDate),
  };
}

/**
 * Map guide to detailed application format
 */
function mapGuideToApplicationDetails(guide: Guide): GuideApplicationDetails {
  const base = mapGuideToApplication(guide);

  return {
    ...base,
    hourlyRate: guide.hourlyRate,
    profileImage: guide.profileImage,
    socialLinks: guide.socialLinks,
    documentRequest: guide.documentRequest,
    createdAt: guide.createdAt,
    isEmailVerified: guide.isEmailVerified,
  };
}

/**
 * Verify admin exists and is active
 */
async function verifyAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new GuideApprovalError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new GuideApprovalError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }
}

/**
 * Get all pending guide applications
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Array of guide applications
 */
export async function getGuideApplications(
  adminId: string,
  filters?: GuideApplicationFilters
): Promise<GuideApplication[]> {
  await verifyAdmin(adminId);

  let guides = getMockGuides();

  // Filter by pending statuses (pending_verification, pending, submitted, or documents_requested)
  guides = guides.filter((g) => {
    if (filters?.status) {
      return g.verificationStatus === filters.status;
    }
    return (
      g.verificationStatus === VerificationStatus.PENDING_VERIFICATION ||
      g.verificationStatus === VerificationStatus.PENDING ||
      g.verificationStatus === VerificationStatus.SUBMITTED ||
      g.verificationStatus === VerificationStatus.DOCUMENTS_REQUESTED
    );
  });

  // Map to applications
  let applications = guides.map(mapGuideToApplication);

  // Sort
  const sortBy = filters?.sortBy || 'createdAt';
  const order = filters?.order || 'desc';

  applications.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'createdAt') {
      comparison = a.submittedAt.getTime() - b.submittedAt.getTime();
    } else if (sortBy === 'name') {
      comparison = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
    }
    return order === 'asc' ? comparison : -comparison;
  });

  return applications;
}

/**
 * Get single guide application details
 * @param adminId - Admin ID performing the request
 * @param guideId - Guide ID to get details for
 * @returns GuideApplicationDetails
 */
export async function getGuideApplicationDetails(
  adminId: string,
  guideId: string
): Promise<GuideApplicationDetails> {
  await verifyAdmin(adminId);

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideApprovalError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  return mapGuideToApplicationDetails(guide);
}

/**
 * Approve a guide application
 * @param adminId - Admin ID performing the approval
 * @param guideId - Guide ID to approve
 * @param notes - Optional approval notes
 * @returns Updated guide
 */
export async function approveGuide(
  adminId: string,
  guideId: string,
  notes?: string
): Promise<Guide> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideApprovalError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Check if guide is in a state that can be approved
  const approvableStatuses = [
    VerificationStatus.PENDING,
    VerificationStatus.PENDING_VERIFICATION,
    VerificationStatus.SUBMITTED,
    VerificationStatus.DOCUMENTS_REQUESTED,
  ];

  if (!approvableStatuses.includes(guide.verificationStatus)) {
    throw new GuideApprovalError(
      `Cannot approve guide with status: ${guide.verificationStatus}`,
      'INVALID_STATUS'
    );
  }

  const previousStatus = guide.verificationStatus;
  const now = new Date();

  // Update guide
  const updatedGuide = updateMockGuide(guideId, {
    verificationStatus: VerificationStatus.VERIFIED,
    isVerified: true,
    verificationProcessedAt: now,
    verificationProcessedBy: adminId,
  });

  if (!updatedGuide) {
    throw new GuideApprovalError('Failed to update guide', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'approve_guide',
    targetType: 'guide',
    targetId: guideId,
    previousValue: { verificationStatus: previousStatus },
    newValue: { verificationStatus: VerificationStatus.VERIFIED },
    reason: notes,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: guideId,
    type: NotificationType.GUIDE_APPROVED,
    title: 'Your Guide Application Has Been Approved!',
    message: 'Congratulations! Your guide application has been approved. You can now create and publish trips.',
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Guide ${guideId} approved by admin ${adminId}`);

  return updatedGuide;
}

/**
 * Reject a guide application
 * @param adminId - Admin ID performing the rejection
 * @param guideId - Guide ID to reject
 * @param reason - Rejection reason (required)
 * @returns Updated guide
 */
export async function rejectGuide(
  adminId: string,
  guideId: string,
  reason: string
): Promise<Guide> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new GuideApprovalError('Rejection reason is required', 'REASON_REQUIRED');
  }

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideApprovalError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Check if guide is in a state that can be rejected
  const rejectableStatuses = [
    VerificationStatus.PENDING,
    VerificationStatus.PENDING_VERIFICATION,
    VerificationStatus.SUBMITTED,
    VerificationStatus.DOCUMENTS_REQUESTED,
  ];

  if (!rejectableStatuses.includes(guide.verificationStatus)) {
    throw new GuideApprovalError(
      `Cannot reject guide with status: ${guide.verificationStatus}`,
      'INVALID_STATUS'
    );
  }

  const previousStatus = guide.verificationStatus;
  const now = new Date();

  // Update guide
  const updatedGuide = updateMockGuide(guideId, {
    verificationStatus: VerificationStatus.REJECTED,
    isVerified: false,
    verificationProcessedAt: now,
    verificationProcessedBy: adminId,
    rejectionReason: reason,
  });

  if (!updatedGuide) {
    throw new GuideApprovalError('Failed to update guide', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'reject_guide',
    targetType: 'guide',
    targetId: guideId,
    previousValue: { verificationStatus: previousStatus },
    newValue: { verificationStatus: VerificationStatus.REJECTED, rejectionReason: reason },
    reason,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: guideId,
    type: NotificationType.GUIDE_REJECTED,
    title: 'Guide Application Update',
    message: `Unfortunately, your guide application was not approved. Reason: ${reason}`,
    data: { rejectionReason: reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Guide ${guideId} rejected by admin ${adminId}: ${reason}`);

  return updatedGuide;
}

/**
 * Request additional documents from guide
 * @param adminId - Admin ID making the request
 * @param guideId - Guide ID
 * @param data - Document request details
 * @returns Updated guide
 */
export async function requestAdditionalDocuments(
  adminId: string,
  guideId: string,
  data: RequestDocumentsDTO
): Promise<Guide> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!data.documentTypes || data.documentTypes.length === 0) {
    throw new GuideApprovalError('Document types are required', 'DOCUMENT_TYPES_REQUIRED');
  }

  if (!data.message || data.message.trim().length === 0) {
    throw new GuideApprovalError('Message is required', 'MESSAGE_REQUIRED');
  }

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideApprovalError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Check if guide is in a state where documents can be requested
  const requestableStatuses = [
    VerificationStatus.PENDING,
    VerificationStatus.PENDING_VERIFICATION,
    VerificationStatus.SUBMITTED,
    VerificationStatus.DOCUMENTS_REQUESTED,
  ];

  if (!requestableStatuses.includes(guide.verificationStatus)) {
    throw new GuideApprovalError(
      `Cannot request documents from guide with status: ${guide.verificationStatus}`,
      'INVALID_STATUS'
    );
  }

  const previousStatus = guide.verificationStatus;
  const now = new Date();

  // Update guide
  const updatedGuide = updateMockGuide(guideId, {
    verificationStatus: VerificationStatus.DOCUMENTS_REQUESTED,
    documentRequest: {
      types: data.documentTypes,
      message: data.message,
      requestedAt: now,
      requestedBy: adminId,
      deadline: data.deadline,
    },
  });

  if (!updatedGuide) {
    throw new GuideApprovalError('Failed to update guide', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'request_documents',
    targetType: 'guide',
    targetId: guideId,
    previousValue: { verificationStatus: previousStatus },
    newValue: {
      verificationStatus: VerificationStatus.DOCUMENTS_REQUESTED,
      documentRequest: updatedGuide.documentRequest,
    },
    reason: data.message,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: guideId,
    type: NotificationType.GUIDE_DOCUMENTS_REQUESTED,
    title: 'Additional Documents Required',
    message: `We need additional documents for your guide application: ${data.message}`,
    data: {
      documentTypes: data.documentTypes,
      deadline: data.deadline?.toISOString(),
    },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Documents requested from guide ${guideId} by admin ${adminId}`);

  return updatedGuide;
}

/**
 * Get guide approval statistics
 * @param adminId - Admin ID performing the request
 * @returns ApprovalStats
 */
export async function getApprovalStats(adminId: string): Promise<ApprovalStats> {
  await verifyAdmin(adminId);

  const guides = getMockGuides();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Count pending
  const pending = guides.filter(
    (g) =>
      g.verificationStatus === VerificationStatus.PENDING ||
      g.verificationStatus === VerificationStatus.PENDING_VERIFICATION ||
      g.verificationStatus === VerificationStatus.SUBMITTED
  ).length;

  // Count documents requested
  const documentsRequested = guides.filter(
    (g) => g.verificationStatus === VerificationStatus.DOCUMENTS_REQUESTED
  ).length;

  // Count approved
  const approvedGuides = guides.filter(
    (g) => g.verificationStatus === VerificationStatus.VERIFIED
  );

  const approvedToday = approvedGuides.filter(
    (g) => g.verificationProcessedAt && g.verificationProcessedAt >= todayStart
  ).length;

  const approvedThisWeek = approvedGuides.filter(
    (g) => g.verificationProcessedAt && g.verificationProcessedAt >= weekAgo
  ).length;

  const approvedThisMonth = approvedGuides.filter(
    (g) => g.verificationProcessedAt && g.verificationProcessedAt >= monthAgo
  ).length;

  // Count rejected this month
  const rejectedThisMonth = guides.filter(
    (g) =>
      g.verificationStatus === VerificationStatus.REJECTED &&
      g.verificationProcessedAt &&
      g.verificationProcessedAt >= monthAgo
  ).length;

  // Calculate average approval time (in hours)
  let totalApprovalTime = 0;
  let approvalCount = 0;

  for (const guide of approvedGuides) {
    if (guide.verificationProcessedAt && guide.verificationSubmittedAt) {
      totalApprovalTime +=
        guide.verificationProcessedAt.getTime() - guide.verificationSubmittedAt.getTime();
      approvalCount++;
    } else if (guide.verificationProcessedAt && guide.createdAt) {
      totalApprovalTime +=
        guide.verificationProcessedAt.getTime() - guide.createdAt.getTime();
      approvalCount++;
    }
  }

  const averageApprovalTime =
    approvalCount > 0
      ? Math.round(totalApprovalTime / approvalCount / (1000 * 60 * 60))
      : 0;

  return {
    pending,
    documentsRequested,
    approvedToday,
    approvedThisWeek,
    approvedThisMonth,
    rejectedThisMonth,
    averageApprovalTime,
  };
}
