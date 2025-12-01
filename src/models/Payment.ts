import { PaymentStatus, PaymentMethodType, Currency } from '../types/enums';

/**
 * Payment entity
 */
export interface Payment {
  /** Unique identifier */
  id: string;
  /** ID of the associated booking */
  bookingId: string;
  /** Payment amount */
  amount: number;
  /** Currency */
  currency: Currency;
  /** Payment method used */
  method: PaymentMethodType;
  /** Payment status */
  status: PaymentStatus;
  /** Transaction ID from payment provider */
  transactionId?: string;
  /** When payment was completed */
  paidAt?: Date;
  /** When payment was refunded */
  refundedAt?: Date;
  /** Associated invoice number */
  invoiceNumber?: string;
  /** Timestamp when payment record was created */
  createdAt: Date;
  /** Timestamp when payment record was last updated */
  updatedAt: Date;
}
