import { Currency } from '../types/enums';

/**
 * Withdrawal status enum
 */
export enum WithdrawalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

/**
 * Withdrawal Request entity - tracks guide withdrawal requests
 */
export interface WithdrawalRequest {
  /** Unique identifier */
  id: string;
  /** Guide's unique identifier */
  guideId: string;
  /** Amount to withdraw */
  amount: number;
  /** Currency */
  currency: Currency;
  /** IBAN for transfer */
  iban: string;
  /** Bank name */
  bankName: string;
  /** Account holder name */
  accountHolderName: string;
  /** Withdrawal status */
  status: WithdrawalStatus;
  /** Timestamp when request was made */
  requestedAt: Date;
  /** Timestamp when request was processed */
  processedAt?: Date;
  /** Reason for failure (if failed) */
  failureReason?: string;
  /** Transaction reference from bank */
  transactionReference?: string;
  // Admin processing fields
  /** Timestamp when approved */
  approvedAt?: Date;
  /** Admin ID who approved */
  approvedBy?: string;
  /** Timestamp when rejected */
  rejectedAt?: Date;
  /** Admin ID who rejected */
  rejectedBy?: string;
  /** Rejection reason */
  rejectionReason?: string;
  /** Timestamp when processing started */
  processingStartedAt?: Date;
  /** Timestamp when completed */
  completedAt?: Date;
  /** Admin ID who processed (completed) */
  processedBy?: string;
  /** Admin notes */
  notes?: string;
  /** Date when auto-approval becomes eligible */
  autoApprovalEligibleAt?: Date;
}
