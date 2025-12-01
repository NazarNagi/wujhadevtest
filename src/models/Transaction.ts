import { Currency } from '../types/enums';

/**
 * Transaction type enum
 */
export enum TransactionType {
  EARNING = 'earning',
  PLATFORM_FEE = 'platform_fee',
  WITHDRAWAL = 'withdrawal',
  REFUND_DEDUCTION = 'refund_deduction',
}

/**
 * Transaction status enum
 */
export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

/**
 * Transaction entity - tracks individual financial transactions for guides
 */
export interface Transaction {
  /** Unique identifier */
  id: string;
  /** Guide's unique identifier */
  guideId: string;
  /** Associated booking ID */
  bookingId: string;
  /** Type of transaction */
  type: TransactionType;
  /** Transaction amount */
  amount: number;
  /** Currency */
  currency: Currency;
  /** Description of the transaction */
  description: string;
  /** Transaction status */
  status: TransactionStatus;
  /** Timestamp when transaction was created */
  createdAt: Date;
}
