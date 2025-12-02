/**
 * Admin Withdrawal DTOs
 * Types for admin withdrawal processing
 */

import { WithdrawalStatus } from '../../../models/WithdrawalRequest';

/**
 * Withdrawal request for admin view (with masked bank details)
 */
export interface AdminWithdrawalRequest {
  id: string;
  guideId: string;
  guideName: string;
  guideEmail: string;
  amount: number;
  currency: string;
  bankAccount: {
    bankName: string;
    accountNumber: string; // Masked: ****1234
    iban: string; // Masked
  };
  status: WithdrawalStatus;
  requestedAt: Date;
  processedAt?: Date;
  processedBy?: string;
  transactionRef?: string;
  rejectionReason?: string;
  notes?: string;
  autoApprovalDate: Date;
  daysUntilAutoApproval: number;
}

/**
 * Extended withdrawal details with guide info
 */
export interface WithdrawalDetails extends AdminWithdrawalRequest {
  guide: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    verificationStatus: string;
    totalEarnings: number;
    availableBalance: number;
    totalWithdrawn: number;
  };
  previousWithdrawals: {
    id: string;
    amount: number;
    status: string;
    requestedAt: Date;
    completedAt?: Date;
  }[];
}

/**
 * Withdrawal statistics for admin dashboard
 */
export interface WithdrawalStats {
  pending: number;
  pendingAmount: number;
  approved: number;
  approvedAmount: number;
  processing: number;
  processingAmount: number;
  completedToday: number;
  completedTodayAmount: number;
  completedThisWeek: number;
  completedThisWeekAmount: number;
  completedThisMonth: number;
  completedThisMonthAmount: number;
  rejectedThisMonth: number;
  rejectedThisMonthAmount: number;
  averageProcessingTime: number; // in hours
}

/**
 * Filters for withdrawal requests
 */
export interface WithdrawalFilters {
  status?: WithdrawalStatus;
  guideId?: string;
  minAmount?: number;
  maxAmount?: number;
  dateFrom?: Date;
  dateTo?: Date;
  sortBy?: 'createdAt' | 'amount' | 'status';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

/**
 * Data for completing a withdrawal
 */
export interface CompleteWithdrawalData {
  transactionRef: string;
  completedAt?: Date;
  notes?: string;
}

/**
 * Result of withdrawal auto-approval processing
 */
export interface WithdrawalAutoApprovalResult {
  processed: number;
  autoApproved: AdminWithdrawalRequest[];
  errors: {
    withdrawalId: string;
    error: string;
  }[];
}

// Re-export WithdrawalStatus for convenience
export { WithdrawalStatus } from '../../../models/WithdrawalRequest';
