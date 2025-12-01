/**
 * Validation Service - Business validation rules
 */

import {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isValidRating,
  isFutureDate,
  isWithinBookingWindow,
  isPositiveNumber,
  isNonEmptyString,
  isValidCardNumber,
  isValidCardExpiry,
  isValidCVV,
} from '../../utils/validators';
import { BOOKING, REVIEW, CUSTOM_GUIDE_BOOKING } from '../../config/constants';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates tourist registration data
 */
export function validateRegistration(data: {
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
}): ValidationResult {
  const errors: string[] = [];

  if (!isValidEmail(data.email)) {
    errors.push('Invalid email format');
  }

  if (!isValidPhone(data.phone)) {
    errors.push('Invalid phone number format');
  }

  if (!isValidPassword(data.password)) {
    errors.push(
      'Password must be at least 8 characters with uppercase, lowercase, and number'
    );
  }

  if (!isNonEmptyString(data.firstName)) {
    errors.push('First name is required');
  }

  if (!isNonEmptyString(data.lastName)) {
    errors.push('Last name is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates booking data
 */
export function validateBooking(data: {
  numberOfPeople: number;
  tripDate: Date;
  tripMaxParticipants: number;
  tripCurrentParticipants: number;
}): ValidationResult {
  const errors: string[] = [];

  if (!isPositiveNumber(data.numberOfPeople)) {
    errors.push('Number of people must be positive');
  }

  if (data.numberOfPeople > BOOKING.MAX_PEOPLE) {
    errors.push(`Maximum ${BOOKING.MAX_PEOPLE} people per booking`);
  }

  const availableSpots = data.tripMaxParticipants - data.tripCurrentParticipants;
  if (data.numberOfPeople > availableSpots) {
    errors.push(`Only ${availableSpots} spots available`);
  }

  if (!isFutureDate(data.tripDate)) {
    errors.push('Trip date must be in the future');
  }

  if (!isWithinBookingWindow(data.tripDate)) {
    errors.push(`Cannot book more than ${BOOKING.MAX_ADVANCE_DAYS} days in advance`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates guest booking info
 */
export function validateGuestInfo(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}): ValidationResult {
  const errors: string[] = [];

  if (!isNonEmptyString(data.firstName)) {
    errors.push('First name is required');
  }

  if (!isNonEmptyString(data.lastName)) {
    errors.push('Last name is required');
  }

  if (!isValidEmail(data.email)) {
    errors.push('Invalid email format');
  }

  if (!isValidPhone(data.phone)) {
    errors.push('Invalid phone number format');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates custom guide booking
 */
export function validateCustomGuideBooking(data: {
  hours: number;
  startDateTime: Date;
  location: string;
}): ValidationResult {
  const errors: string[] = [];

  if (data.hours < CUSTOM_GUIDE_BOOKING.MIN_HOURS) {
    errors.push(`Minimum ${CUSTOM_GUIDE_BOOKING.MIN_HOURS} hours required`);
  }

  if (data.hours > CUSTOM_GUIDE_BOOKING.MAX_HOURS) {
    errors.push(`Maximum ${CUSTOM_GUIDE_BOOKING.MAX_HOURS} hours per booking`);
  }

  if (!isFutureDate(data.startDateTime)) {
    errors.push('Booking date must be in the future');
  }

  if (!isNonEmptyString(data.location)) {
    errors.push('Location is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates payment card details
 */
export function validateCardDetails(data: {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardholderName: string;
}): ValidationResult {
  const errors: string[] = [];

  if (!isValidCardNumber(data.cardNumber)) {
    errors.push('Invalid card number');
  }

  if (!isValidCardExpiry(data.expiryMonth, data.expiryYear)) {
    errors.push('Card has expired or invalid expiry date');
  }

  if (!isValidCVV(data.cvv)) {
    errors.push('Invalid CVV');
  }

  if (!isNonEmptyString(data.cardholderName)) {
    errors.push('Cardholder name is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates review data
 */
export function validateReview(data: {
  rating: number;
  title: string;
  comment: string;
  tripId?: string;
  guideId?: string;
}): ValidationResult {
  const errors: string[] = [];

  if (!isValidRating(data.rating)) {
    errors.push(`Rating must be between ${REVIEW.MIN_RATING} and ${REVIEW.MAX_RATING}`);
  }

  if (!isNonEmptyString(data.title)) {
    errors.push('Review title is required');
  }

  if (!isNonEmptyString(data.comment)) {
    errors.push('Review comment is required');
  }

  if (data.comment && data.comment.length > REVIEW.MAX_COMMENT_LENGTH) {
    errors.push(`Comment must be less than ${REVIEW.MAX_COMMENT_LENGTH} characters`);
  }

  if (!data.tripId && !data.guideId) {
    errors.push('Review must be for either a trip or a guide');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates password change
 */
export function validatePasswordChange(oldPassword: string, newPassword: string): ValidationResult {
  const errors: string[] = [];

  if (!isNonEmptyString(oldPassword)) {
    errors.push('Current password is required');
  }

  if (!isValidPassword(newPassword)) {
    errors.push(
      'New password must be at least 8 characters with uppercase, lowercase, and number'
    );
  }

  if (oldPassword === newPassword) {
    errors.push('New password must be different from current password');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
