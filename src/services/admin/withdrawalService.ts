/**
 * Withdrawal Service for Admin
 * Handles admin operations for withdrawal processing
 */

import { WithdrawalRequest, WithdrawalStatus } from '../../models/WithdrawalRequest';
import {
  AdminWithdrawalRequest,
  WithdrawalDetails,
  WithdrawalStats,
  WithdrawalFilters,
  CompleteWithdrawalData,
  WithdrawalAutoApprovalResult,
} from '../../types/dto/admin/withdrawal';
import { PaginatedResult } from '../../types/dto';
import { NotificationType, Currency } from '../../types/enums';
import { adminRepository } from '../../db/repositories';
import { getMockGuideById } from '../../repositories/mockData/guides';
import {
  getMockWithdrawalRequests,
  getMockWithdrawalRequestById,
  getMockWithdrawalRequestsByGuide,
  updateMockWithdrawalRequest,
  getMockGuideEarnings,
  updateMockGuideEarnings,
} from '../../repositories/mockData/guideStores';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { generateId } from '../../utils/generators';
import { WITHDRAWAL_CONFIG } from '../../config/constants';

/**
 * Custom error class for withdrawal errors
 */
export class WithdrawalError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'WithdrawalError';
  }
}

/**
 * Verify admin exists and is active
 */
async function verifyAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new WithdrawalError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new WithdrawalError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }
}

/**
 * Calculate auto-approval date based on request date
 */
function calculateAutoApprovalDate(requestedAt: Date): Date {
  const autoApprovalDate = new Date(requestedAt);
  autoApprovalDate.setDate(autoApprovalDate.getDate() + WITHDRAWAL_CONFIG.AUTO_APPROVAL_DAYS);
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
 * Mask IBAN for display
 */
function maskIban(iban: string): string {
  if (!iban || iban.length < 8) return iban;
  return iban.slice(0, 4) + '****' + iban.slice(-4);
}

/**
 * Map withdrawal to admin view format
 */
function mapToAdminWithdrawalRequest(withdrawal: WithdrawalRequest): AdminWithdrawalRequest {
  const guide = getMockGuideById(withdrawal.guideId);
  const autoApprovalDate = withdrawal.autoApprovalEligibleAt || calculateAutoApprovalDate(withdrawal.requestedAt);

  return {
    id: withdrawal.id,
    guideId: withdrawal.guideId,
    guideName: guide ? `${guide.firstName} ${guide.lastName}` : 'Unknown',
    guideEmail: guide?.email || 'Unknown',
    amount: withdrawal.amount,
    currency: withdrawal.currency,
    bankAccount: {
      bankName: withdrawal.bankName,
      accountNumber: '****' + withdrawal.iban.slice(-4),
      iban: maskIban(withdrawal.iban),
    },
    status: withdrawal.status,
    requestedAt: withdrawal.requestedAt,
    processedAt: withdrawal.processedAt || withdrawal.completedAt,
    processedBy: withdrawal.processedBy,
    transactionRef: withdrawal.transactionReference,
    rejectionReason: withdrawal.rejectionReason,
    notes: withdrawal.notes,
    autoApprovalDate,
    daysUntilAutoApproval: calculateDaysUntilAutoApproval(autoApprovalDate),
  };
}

/**
 * Get all withdrawal requests with optional filters
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Paginated withdrawal requests
 */
export async function getWithdrawalRequests(
  adminId: string,
  filters?: WithdrawalFilters
): Promise<PaginatedResult<AdminWithdrawalRequest>> {
  await verifyAdmin(adminId);

  let withdrawals = getMockWithdrawalRequests();

  // Apply filters
  if (filters?.status) {
    withdrawals = withdrawals.filter((w) => w.status === filters.status);
  }

  if (filters?.guideId) {
    withdrawals = withdrawals.filter((w) => w.guideId === filters.guideId);
  }

  if (filters?.minAmount !== undefined) {
    withdrawals = withdrawals.filter((w) => w.amount >= filters.minAmount!);
  }

  if (filters?.maxAmount !== undefined) {
    withdrawals = withdrawals.filter((w) => w.amount <= filters.maxAmount!);
  }

  if (filters?.dateFrom) {
    withdrawals = withdrawals.filter((w) => new Date(w.requestedAt) >= new Date(filters.dateFrom!));
  }

  if (filters?.dateTo) {
    withdrawals = withdrawals.filter((w) => new Date(w.requestedAt) <= new Date(filters.dateTo!));
  }

  // Sort
  const sortBy = filters?.sortBy || 'createdAt';
  const order = filters?.order || 'desc';

  withdrawals.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'createdAt') {
      comparison = new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime();
    } else if (sortBy === 'amount') {
      comparison = a.amount - b.amount;
    } else if (sortBy === 'status') {
      comparison = a.status.localeCompare(b.status);
    }
    return order === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const start = (page - 1) * limit;
  const total = withdrawals.length;
  const totalPages = Math.ceil(total / limit);

  const paginatedData = withdrawals.slice(start, start + limit);

  return {
    data: paginatedData.map(mapToAdminWithdrawalRequest),
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Get single withdrawal request details
 * Returns comprehensive information about a withdrawal including:
 * - Basic withdrawal request data with masked bank account info
 * - Associated guide's profile and financial information
 * - History of previous withdrawals from the same guide
 * @param adminId - Admin ID performing the request
 * @param withdrawalId - Withdrawal ID
 * @returns Withdrawal details with guide info and history
 */
export async function getWithdrawalDetails(
  adminId: string,
  withdrawalId: string
): Promise<WithdrawalDetails> {
  await verifyAdmin(adminId);

  const withdrawal = getMockWithdrawalRequestById(withdrawalId);
  if (!withdrawal) {
    throw new WithdrawalError('Withdrawal not found', 'WITHDRAWAL_NOT_FOUND');
  }

  const guide = getMockGuideById(withdrawal.guideId);
  if (!guide) {
    throw new WithdrawalError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const earnings = getMockGuideEarnings(withdrawal.guideId);
  const allWithdrawals = getMockWithdrawalRequestsByGuide(withdrawal.guideId);

  // Map base request with masked bank account details
  const baseRequest = mapToAdminWithdrawalRequest(withdrawal);

  return {
    ...baseRequest,
    // Guide information for verification and context
    guide: {
      id: guide.id,
      firstName: guide.firstName,
      lastName: guide.lastName,
      email: guide.email,
      phone: guide.phone,
      verificationStatus: guide.verificationStatus,
      totalEarnings: earnings?.totalEarnings || 0,
      availableBalance: earnings?.availableBalance || 0,
      totalWithdrawn: earnings?.totalWithdrawn || 0,
    },
    // Previous withdrawal history excluding current request
    previousWithdrawals: allWithdrawals
      .filter((w) => w.id !== withdrawalId)
      .map((w) => ({
        id: w.id,
        amount: w.amount,
        status: w.status,
        requestedAt: w.requestedAt,
        completedAt: w.completedAt,
      })),
  };
}

/**
 * Approve a withdrawal request
 * @param adminId - Admin ID performing the approval
 * @param withdrawalId - Withdrawal ID
 * @param notes - Optional notes
 * @returns Updated withdrawal
 */
export async function approveWithdrawal(
  adminId: string,
  withdrawalId: string,
  notes?: string
): Promise<AdminWithdrawalRequest> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const withdrawal = getMockWithdrawalRequestById(withdrawalId);
  if (!withdrawal) {
    throw new WithdrawalError('Withdrawal not found', 'WITHDRAWAL_NOT_FOUND');
  }

  if (withdrawal.status !== WithdrawalStatus.PENDING) {
    throw new WithdrawalError(
      `Cannot approve withdrawal with status: ${withdrawal.status}`,
      'INVALID_STATUS'
    );
  }

  const now = new Date();
  const previousStatus = withdrawal.status;

  // Update withdrawal
  const updatedWithdrawal = updateMockWithdrawalRequest(withdrawalId, {
    status: WithdrawalStatus.APPROVED,
    approvedAt: now,
    approvedBy: adminId,
    notes: notes || withdrawal.notes,
  });

  if (!updatedWithdrawal) {
    throw new WithdrawalError('Failed to update withdrawal', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'approve_withdrawal',
    targetType: 'withdrawal',
    targetId: withdrawalId,
    previousValue: { status: previousStatus },
    newValue: { status: WithdrawalStatus.APPROVED },
    reason: notes,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: withdrawal.guideId,
    type: NotificationType.WITHDRAWAL_APPROVED,
    title: 'Withdrawal Approved',
    message: `Your withdrawal request for ${withdrawal.amount} ${withdrawal.currency} has been approved and will be processed soon.`,
    data: { withdrawalId },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Withdrawal ${withdrawalId} approved by admin ${adminId}`);

  return mapToAdminWithdrawalRequest(updatedWithdrawal);
}

/**
 * Reject a withdrawal request
 * @param adminId - Admin ID performing the rejection
 * @param withdrawalId - Withdrawal ID
 * @param reason - Rejection reason (required)
 * @returns Updated withdrawal
 */
export async function rejectWithdrawal(
  adminId: string,
  withdrawalId: string,
  reason: string
): Promise<AdminWithdrawalRequest> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new WithdrawalError('Rejection reason is required', 'REASON_REQUIRED');
  }

  const withdrawal = getMockWithdrawalRequestById(withdrawalId);
  if (!withdrawal) {
    throw new WithdrawalError('Withdrawal not found', 'WITHDRAWAL_NOT_FOUND');
  }

  if (withdrawal.status !== WithdrawalStatus.PENDING && withdrawal.status !== WithdrawalStatus.APPROVED) {
    throw new WithdrawalError(
      `Cannot reject withdrawal with status: ${withdrawal.status}`,
      'INVALID_STATUS'
    );
  }

  const now = new Date();
  const previousStatus = withdrawal.status;

  // Update withdrawal
  const updatedWithdrawal = updateMockWithdrawalRequest(withdrawalId, {
    status: WithdrawalStatus.REJECTED,
    rejectedAt: now,
    rejectedBy: adminId,
    rejectionReason: reason,
    processedAt: now,
  });

  if (!updatedWithdrawal) {
    throw new WithdrawalError('Failed to update withdrawal', 'UPDATE_FAILED');
  }

  // Restore available balance
  const earnings = getMockGuideEarnings(withdrawal.guideId);
  if (earnings) {
    updateMockGuideEarnings(withdrawal.guideId, {
      availableBalance: earnings.availableBalance + withdrawal.amount,
    });
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'reject_withdrawal',
    targetType: 'withdrawal',
    targetId: withdrawalId,
    previousValue: { status: previousStatus },
    newValue: { status: WithdrawalStatus.REJECTED, rejectionReason: reason },
    reason,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: withdrawal.guideId,
    type: NotificationType.WITHDRAWAL_REJECTED,
    title: 'Withdrawal Rejected',
    message: `Your withdrawal request for ${withdrawal.amount} ${withdrawal.currency} was not approved. Reason: ${reason}`,
    data: { withdrawalId, rejectionReason: reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Withdrawal ${withdrawalId} rejected by admin ${adminId}: ${reason}`);

  return mapToAdminWithdrawalRequest(updatedWithdrawal);
}

/**
 * Mark withdrawal as processing
 * @param adminId - Admin ID
 * @param withdrawalId - Withdrawal ID
 * @param transactionRef - Optional transaction reference
 * @returns Updated withdrawal
 */
export async function markWithdrawalProcessing(
  adminId: string,
  withdrawalId: string,
  transactionRef?: string
): Promise<AdminWithdrawalRequest> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const withdrawal = getMockWithdrawalRequestById(withdrawalId);
  if (!withdrawal) {
    throw new WithdrawalError('Withdrawal not found', 'WITHDRAWAL_NOT_FOUND');
  }

  if (withdrawal.status !== WithdrawalStatus.APPROVED) {
    throw new WithdrawalError(
      `Cannot mark withdrawal as processing with status: ${withdrawal.status}`,
      'INVALID_STATUS'
    );
  }

  const now = new Date();
  const previousStatus = withdrawal.status;

  // Update withdrawal
  const updatedWithdrawal = updateMockWithdrawalRequest(withdrawalId, {
    status: WithdrawalStatus.PROCESSING,
    processingStartedAt: now,
    transactionReference: transactionRef || withdrawal.transactionReference,
  });

  if (!updatedWithdrawal) {
    throw new WithdrawalError('Failed to update withdrawal', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'process_withdrawal',
    targetType: 'withdrawal',
    targetId: withdrawalId,
    previousValue: { status: previousStatus },
    newValue: { status: WithdrawalStatus.PROCESSING, transactionRef },
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: withdrawal.guideId,
    type: NotificationType.WITHDRAWAL_PROCESSING,
    title: 'Withdrawal Processing',
    message: `Your withdrawal of ${withdrawal.amount} ${withdrawal.currency} is being processed. Bank transfer initiated.`,
    data: { withdrawalId, transactionRef },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Withdrawal ${withdrawalId} marked as processing by admin ${adminId}`);

  return mapToAdminWithdrawalRequest(updatedWithdrawal);
}

/**
 * Mark withdrawal as completed
 * @param adminId - Admin ID
 * @param withdrawalId - Withdrawal ID
 * @param data - Completion data
 * @returns Updated withdrawal
 */
export async function completeWithdrawal(
  adminId: string,
  withdrawalId: string,
  data: CompleteWithdrawalData
): Promise<AdminWithdrawalRequest> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!data.transactionRef) {
    throw new WithdrawalError('Transaction reference is required', 'TRANSACTION_REF_REQUIRED');
  }

  const withdrawal = getMockWithdrawalRequestById(withdrawalId);
  if (!withdrawal) {
    throw new WithdrawalError('Withdrawal not found', 'WITHDRAWAL_NOT_FOUND');
  }

  if (withdrawal.status !== WithdrawalStatus.PROCESSING) {
    throw new WithdrawalError(
      `Cannot complete withdrawal with status: ${withdrawal.status}`,
      'INVALID_STATUS'
    );
  }

  const now = data.completedAt || new Date();
  const previousStatus = withdrawal.status;

  // Update withdrawal
  const updatedWithdrawal = updateMockWithdrawalRequest(withdrawalId, {
    status: WithdrawalStatus.COMPLETED,
    completedAt: now,
    processedAt: now,
    processedBy: adminId,
    transactionReference: data.transactionRef,
    notes: data.notes || withdrawal.notes,
  });

  if (!updatedWithdrawal) {
    throw new WithdrawalError('Failed to update withdrawal', 'UPDATE_FAILED');
  }

  // Update guide's total withdrawn
  const earnings = getMockGuideEarnings(withdrawal.guideId);
  if (earnings) {
    updateMockGuideEarnings(withdrawal.guideId, {
      totalWithdrawn: earnings.totalWithdrawn + withdrawal.amount,
    });
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'complete_withdrawal',
    targetType: 'withdrawal',
    targetId: withdrawalId,
    previousValue: { status: previousStatus },
    newValue: { status: WithdrawalStatus.COMPLETED, transactionRef: data.transactionRef },
    reason: data.notes,
  });

  // Send notification to guide
  addMockNotification({
    id: generateId(),
    userId: withdrawal.guideId,
    type: NotificationType.WITHDRAWAL_COMPLETED,
    title: 'Withdrawal Completed',
    message: `Your withdrawal of ${withdrawal.amount} ${withdrawal.currency} has been completed. Transaction ref: ${data.transactionRef}`,
    data: { withdrawalId, transactionRef: data.transactionRef },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Withdrawal ${withdrawalId} completed by admin ${adminId}`);

  return mapToAdminWithdrawalRequest(updatedWithdrawal);
}

/**
 * Get withdrawal statistics
 * @param adminId - Admin ID
 * @returns Withdrawal statistics
 */
export async function getWithdrawalStats(adminId: string): Promise<WithdrawalStats> {
  await verifyAdmin(adminId);

  const withdrawals = getMockWithdrawalRequests();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Pending
  const pending = withdrawals.filter((w) => w.status === WithdrawalStatus.PENDING);
  const pendingAmount = pending.reduce((sum, w) => sum + w.amount, 0);

  // Approved
  const approved = withdrawals.filter((w) => w.status === WithdrawalStatus.APPROVED);
  const approvedAmount = approved.reduce((sum, w) => sum + w.amount, 0);

  // Processing
  const processing = withdrawals.filter((w) => w.status === WithdrawalStatus.PROCESSING);
  const processingAmount = processing.reduce((sum, w) => sum + w.amount, 0);

  // Completed
  const completed = withdrawals.filter((w) => w.status === WithdrawalStatus.COMPLETED);

  const completedToday = completed.filter((w) => w.completedAt && new Date(w.completedAt) >= todayStart);
  const completedTodayAmount = completedToday.reduce((sum, w) => sum + w.amount, 0);

  const completedThisWeek = completed.filter((w) => w.completedAt && new Date(w.completedAt) >= weekAgo);
  const completedThisWeekAmount = completedThisWeek.reduce((sum, w) => sum + w.amount, 0);

  const completedThisMonth = completed.filter((w) => w.completedAt && new Date(w.completedAt) >= monthAgo);
  const completedThisMonthAmount = completedThisMonth.reduce((sum, w) => sum + w.amount, 0);

  // Rejected this month
  const rejectedThisMonth = withdrawals.filter(
    (w) => w.status === WithdrawalStatus.REJECTED && w.rejectedAt && new Date(w.rejectedAt) >= monthAgo
  );
  const rejectedThisMonthAmount = rejectedThisMonth.reduce((sum, w) => sum + w.amount, 0);

  // Calculate average processing time (in hours)
  let totalProcessingTime = 0;
  let processedCount = 0;

  for (const w of completed) {
    if (w.completedAt && w.requestedAt) {
      totalProcessingTime += new Date(w.completedAt).getTime() - new Date(w.requestedAt).getTime();
      processedCount++;
    }
  }

  const averageProcessingTime =
    processedCount > 0 ? Math.round(totalProcessingTime / processedCount / (1000 * 60 * 60)) : 0;

  return {
    pending: pending.length,
    pendingAmount,
    approved: approved.length,
    approvedAmount,
    processing: processing.length,
    processingAmount,
    completedToday: completedToday.length,
    completedTodayAmount,
    completedThisWeek: completedThisWeek.length,
    completedThisWeekAmount,
    completedThisMonth: completedThisMonth.length,
    completedThisMonthAmount,
    rejectedThisMonth: rejectedThisMonth.length,
    rejectedThisMonthAmount,
    averageProcessingTime,
  };
}

/**
 * Get withdrawals nearing auto-approval deadline
 * @param adminId - Admin ID
 * @param daysThreshold - Days threshold (default: 1)
 * @returns Withdrawals near auto-approval
 */
export async function getWithdrawalsNearingAutoApproval(
  adminId: string,
  daysThreshold: number = 1
): Promise<AdminWithdrawalRequest[]> {
  await verifyAdmin(adminId);

  const withdrawals = getMockWithdrawalRequests();
  const now = new Date();

  const nearingAutoApproval = withdrawals.filter((w) => {
    if (w.status !== WithdrawalStatus.PENDING) return false;

    const autoApprovalDate = w.autoApprovalEligibleAt || calculateAutoApprovalDate(w.requestedAt);
    const daysUntil = calculateDaysUntilAutoApproval(autoApprovalDate);

    return daysUntil <= daysThreshold && daysUntil >= 0;
  });

  return nearingAutoApproval.map(mapToAdminWithdrawalRequest);
}

/**
 * Process auto-approvals for withdrawals pending too long
 * @param adminId - Admin ID (used for audit logging)
 * @returns Auto-approval result
 */
export async function processWithdrawalAutoApprovals(adminId: string): Promise<WithdrawalAutoApprovalResult> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const withdrawals = getMockWithdrawalRequests();
  const now = new Date();

  const result: WithdrawalAutoApprovalResult = {
    processed: 0,
    autoApproved: [],
    errors: [],
  };

  for (const withdrawal of withdrawals) {
    if (withdrawal.status !== WithdrawalStatus.PENDING) continue;

    const autoApprovalDate = withdrawal.autoApprovalEligibleAt || calculateAutoApprovalDate(withdrawal.requestedAt);

    if (now >= autoApprovalDate) {
      try {
        // Auto-approve the withdrawal
        const updatedWithdrawal = updateMockWithdrawalRequest(withdrawal.id, {
          status: WithdrawalStatus.APPROVED,
          approvedAt: now,
          approvedBy: 'SYSTEM',
          notes: 'Auto-approved after deadline',
        });

        if (updatedWithdrawal) {
          result.processed++;
          result.autoApproved.push(mapToAdminWithdrawalRequest(updatedWithdrawal));

          // Create audit log
          addMockAuditLog({
            adminId: 'SYSTEM',
            action: 'auto_approve_withdrawal',
            targetType: 'withdrawal',
            targetId: withdrawal.id,
            previousValue: { status: WithdrawalStatus.PENDING },
            newValue: { status: WithdrawalStatus.APPROVED },
            reason: 'Auto-approved after ' + WITHDRAWAL_CONFIG.AUTO_APPROVAL_DAYS + ' days',
          });

          // Send notification to guide
          addMockNotification({
            id: generateId(),
            userId: withdrawal.guideId,
            type: NotificationType.WITHDRAWAL_AUTO_APPROVED,
            title: 'Withdrawal Auto-Approved',
            message: `Your withdrawal request for ${withdrawal.amount} ${withdrawal.currency} has been automatically approved and will be processed soon.`,
            data: { withdrawalId: withdrawal.id },
            isRead: false,
            createdAt: now,
          });

          console.log(`[SYSTEM] Withdrawal ${withdrawal.id} auto-approved`);
        }
      } catch (error) {
        result.errors.push({
          withdrawalId: withdrawal.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }
  }

  console.log(`[SYSTEM] Processed ${result.processed} auto-approvals`);

  return result;
}
