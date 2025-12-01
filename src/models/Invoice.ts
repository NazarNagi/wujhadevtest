import { Currency } from '../types/enums';

/**
 * Invoice entity
 */
export interface Invoice {
  /** Unique identifier */
  id: string;
  /** ID of the associated payment */
  paymentId: string;
  /** ID of the associated booking */
  bookingId: string;
  /** Invoice number (formatted) */
  invoiceNumber: string;
  /** Tourist/Guest information */
  touristInfo: InvoiceTouristInfo;
  /** Line items */
  items: InvoiceItem[];
  /** Subtotal before taxes */
  subtotal: number;
  /** Tax amount */
  taxes: number;
  /** Total amount */
  total: number;
  /** Currency */
  currency: Currency;
  /** When invoice was issued */
  issuedAt: Date;
  /** PDF URL (if generated) */
  pdfUrl?: string;
}

/**
 * Invoice tourist information
 */
export interface InvoiceTouristInfo {
  name: string;
  email: string;
  phone?: string;
}

/**
 * Invoice line item
 */
export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}
