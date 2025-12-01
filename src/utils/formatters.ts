import { Currency } from '../types/enums';

/**
 * Formatting utility functions
 */

/**
 * Formats price with currency
 */
export function formatPrice(amount: number, currency: Currency = Currency.SAR): string {
  const formatter = new Intl.NumberFormat('en-SA', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  });
  return formatter.format(amount);
}

/**
 * Formats date for display
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

/**
 * Formats date and time for display
 */
export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('en-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Formats time for display (HH:mm)
 */
export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-SA', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Formats duration in hours/days
 */
export function formatDuration(hours: number, days?: number): string {
  if (days && days > 0) {
    return days === 1 ? '1 day' : `${days} days`;
  }
  if (hours < 24) {
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }
  const d = Math.floor(hours / 24);
  const h = hours % 24;
  let result = d === 1 ? '1 day' : `${d} days`;
  if (h > 0) {
    result += h === 1 ? ' 1 hour' : ` ${h} hours`;
  }
  return result;
}

/**
 * Formats phone number for display
 */
export function formatPhone(phone: string): string {
  // Remove non-digits
  const digits = phone.replace(/\D/g, '');
  // Format as +XXX XX XXX XXXX
  if (digits.length >= 12) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  return phone;
}

/**
 * Truncates text to specified length
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Capitalizes first letter of each word
 */
export function capitalizeWords(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Gets initials from name
 */
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/**
 * Masks card number for display (shows last 4 digits)
 */
export function maskCardNumber(lastFourDigits: string): string {
  return `**** **** **** ${lastFourDigits}`;
}
