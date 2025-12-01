import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique ID using UUID v4
 */
export function generateId(): string {
  return uuidv4();
}

/**
 * Generates a booking reference number
 * Format: WJ-YYYY-XXXXXX (e.g., "WJ-2024-A1B2C3")
 */
export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const prefix = 'WJ';
  const year = new Date().getFullYear();
  let random = '';
  for (let i = 0; i < 6; i++) {
    random += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${year}-${random}`;
}

/**
 * Generates an invoice number
 * Format: INV-YYYYMMDD-XXXXX
 */
export function generateInvoiceNumber(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 99999)
    .toString()
    .padStart(5, '0');
  return `INV-${dateStr}-${random}`;
}

/**
 * Generates a ticket number
 * Format: TKT-XXXXXX-XXXX
 */
export function generateTicketNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ticketNumber = 'TKT-';
  for (let i = 0; i < 6; i++) {
    ticketNumber += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  ticketNumber += '-';
  for (let i = 0; i < 4; i++) {
    ticketNumber += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ticketNumber;
}

/**
 * Generates a transaction ID
 * Format: TXN-XXXXXXXXXX
 */
export function generateTransactionId(): string {
  const chars = '0123456789ABCDEF';
  let transactionId = 'TXN-';
  for (let i = 0; i < 10; i++) {
    transactionId += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return transactionId;
}

/**
 * Generates a random token for password reset, email verification, etc.
 */
export function generateToken(): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 64; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

/**
 * Generates a simple hash for passwords (mock implementation)
 * 
 * WARNING: This is a mock implementation for development/testing ONLY.
 * This function provides NO security - passwords are NOT cryptographically hashed.
 * For production, replace with bcrypt, argon2, or similar secure hashing:
 * 
 * @example
 * // Production example with bcrypt:
 * // import bcrypt from 'bcrypt';
 * // const saltRounds = 10;
 * // return bcrypt.hashSync(password, saltRounds);
 * 
 * @param password - Plain text password
 * @returns Mock hash (NOT SECURE - development only)
 */
export function hashPassword(password: string): string {
  // MOCK ONLY - NOT SECURE! Use bcrypt in production
  return `hashed_${password}_${Date.now()}`;
}

/**
 * Verifies a password against its hash (mock implementation)
 * 
 * WARNING: This is a mock implementation for development/testing ONLY.
 * For production, use bcrypt.compare or similar secure verification.
 * 
 * @param password - Plain text password to verify
 * @param hash - Hash to verify against
 * @returns true if password matches (mock verification)
 */
export function verifyPassword(password: string, hash: string): boolean {
  // MOCK ONLY - NOT SECURE! Use bcrypt.compare in production
  return hash.startsWith(`hashed_${password}_`);
}
