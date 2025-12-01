import { Currency } from '../types/enums';

/**
 * Withdrawal status enum
 */
export enum WithdrawalStatus {
  PENDING = 'pending',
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
}
