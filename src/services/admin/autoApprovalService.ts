/**
 * Auto-Approval Service
 * Handles automatic approval of guides after the configured time period
 */

import { Guide, VerificationStatus } from '../../models/Guide';
import { AutoApprovalResult } from '../../types/dto/admin/guideApproval';
import {
  getMockGuides,
  getMockGuideById,
  updateMockGuide,
} from '../../repositories/mockData/guides';
import { getMockAdminById } from '../../repositories/mockData/admins';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { NotificationType } from '../../types/enums';
import { ADMIN_CONFIG } from '../../config/constants';
import { generateId } from '../../utils/generators';

/**
 * Custom error class for auto-approval errors
 */
export class AutoApprovalError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'AutoApprovalError';
  }
}

/**
 * Calculate auto-approval date for a guide
 * @param registrationDate - The guide's registration date
 * @returns Date when auto-approval becomes eligible
 */
export function calculateAutoApprovalDate(registrationDate: Date): Date {
  const autoApprovalDate = new Date(registrationDate);
  autoApprovalDate.setDate(autoApprovalDate.getDate() + ADMIN_CONFIG.AUTO_APPROVAL_DAYS);
  return autoApprovalDate;
}

/**
 * Check if a specific guide is eligible for auto-approval
 * @param guideId - Guide ID to check
 * @returns boolean indicating eligibility
 */
export async function isEligibleForAutoApproval(guideId: string): Promise<boolean> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AutoApprovalError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Must be in pending status
  const eligibleStatuses = [
    VerificationStatus.PENDING,
    VerificationStatus.PENDING_VERIFICATION,
    VerificationStatus.SUBMITTED,
  ];

  if (!eligibleStatuses.includes(guide.verificationStatus)) {
    return false;
  }

  // Must have passed the auto-approval period
  const autoApprovalDate = guide.autoApprovalEligibleAt || calculateAutoApprovalDate(guide.createdAt);
  return new Date() >= autoApprovalDate;
}

/**
 * Get all guides approaching auto-approval deadline
 * @param daysThreshold - Number of days before auto-approval to include
 * @returns Array of guides nearing auto-approval
 */
export async function getGuidesNearingAutoApproval(daysThreshold: number): Promise<Guide[]> {
  const guides = getMockGuides();
  const now = new Date();
  const thresholdDate = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);

  return guides.filter((guide) => {
    // Must be in pending status
    const eligibleStatuses = [
      VerificationStatus.PENDING,
      VerificationStatus.PENDING_VERIFICATION,
      VerificationStatus.SUBMITTED,
    ];

    if (!eligibleStatuses.includes(guide.verificationStatus)) {
      return false;
    }

    const autoApprovalDate = guide.autoApprovalEligibleAt || calculateAutoApprovalDate(guide.createdAt);
    
    // Include if auto-approval date is within threshold or has passed
    return autoApprovalDate <= thresholdDate;
  });
}

/**
 * Auto-approve a single guide
 */
async function autoApproveGuide(guide: Guide): Promise<Guide> {
  const now = new Date();

  // Update guide
  const updatedGuide = updateMockGuide(guide.id, {
    verificationStatus: VerificationStatus.VERIFIED,
    isVerified: true,
    verificationProcessedAt: now,
    verificationProcessedBy: 'SYSTEM',
  });

  if (!updatedGuide) {
    throw new AutoApprovalError('Failed to update guide', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId: 'SYSTEM',
    action: 'auto_approve_guide',
    targetType: 'guide',
    targetId: guide.id,
    previousValue: { verificationStatus: guide.verificationStatus },
    newValue: { verificationStatus: VerificationStatus.VERIFIED },
    reason: `Auto-approved after ${ADMIN_CONFIG.AUTO_APPROVAL_DAYS} days without admin action`,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: guide.id,
    type: NotificationType.GUIDE_AUTO_APPROVED,
    title: 'Your Guide Application Has Been Approved!',
    message: 'Your guide application has been automatically approved. You can now create and publish trips!',
    isRead: false,
    createdAt: now,
  });

  console.log(`[AUTO-APPROVAL] Guide ${guide.id} (${guide.email}) auto-approved`);

  return updatedGuide;
}

/**
 * Process all guides eligible for auto-approval
 * @returns AutoApprovalResult with details of processed guides
 */
export async function processAutoApprovals(): Promise<AutoApprovalResult> {
  const guides = getMockGuides();
  const now = new Date();
  const result: AutoApprovalResult = {
    processed: 0,
    autoApproved: [],
    errors: [],
    processedAt: now,
  };

  // Find all eligible guides
  const eligibleStatuses = [
    VerificationStatus.PENDING,
    VerificationStatus.PENDING_VERIFICATION,
    VerificationStatus.SUBMITTED,
  ];

  const eligibleGuides = guides.filter((guide) => {
    if (!eligibleStatuses.includes(guide.verificationStatus)) {
      return false;
    }

    const autoApprovalDate = guide.autoApprovalEligibleAt || calculateAutoApprovalDate(guide.createdAt);
    return now >= autoApprovalDate;
  });

  result.processed = eligibleGuides.length;

  // Process each eligible guide
  for (const guide of eligibleGuides) {
    try {
      const approvedGuide = await autoApproveGuide(guide);
      result.autoApproved.push({
        guideId: approvedGuide.id,
        firstName: approvedGuide.firstName,
        lastName: approvedGuide.lastName,
        email: approvedGuide.email,
      });
    } catch (error) {
      result.errors.push({
        guideId: guide.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  console.log(
    `[AUTO-APPROVAL] Processed ${result.processed} guides. Approved: ${result.autoApproved.length}, Errors: ${result.errors.length}`
  );

  return result;
}

/**
 * Manually trigger auto-approval check
 * @param adminId - Admin ID triggering the check
 * @returns AutoApprovalResult
 */
export async function triggerAutoApprovalCheck(adminId: string): Promise<AutoApprovalResult> {
  const admin = getMockAdminById(adminId);
  if (!admin) {
    throw new AutoApprovalError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new AutoApprovalError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }

  console.log(`[AUTO-APPROVAL] Manual check triggered by admin ${adminId}`);

  const result = await processAutoApprovals();

  // Log the manual trigger
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'auto_approve_guide',
    targetType: 'settings',
    targetId: 'auto-approval-trigger',
    newValue: {
      triggeredBy: adminId,
      processed: result.processed,
      approved: result.autoApproved.length,
      errors: result.errors.length,
    },
    reason: 'Manual auto-approval check triggered',
  });

  return result;
}
