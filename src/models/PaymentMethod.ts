import { PaymentMethodType } from '../types/enums';

/**
 * Saved Payment Method entity (for registered users)
 */
export interface PaymentMethod {
  /** Unique identifier */
  id: string;
  /** ID of the tourist who owns this payment method */
  touristId: string;
  /** Type of payment method */
  type: PaymentMethodType;
  /** Last four digits of card */
  lastFourDigits: string;
  /** Card expiry date (MM/YY) */
  expiryDate: string;
  /** Whether this is the default payment method */
  isDefault: boolean;
  /** Cardholder name */
  cardholderName: string;
  /** Timestamp when payment method was added */
  createdAt: Date;
}
