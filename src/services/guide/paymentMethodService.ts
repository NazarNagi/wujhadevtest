/**
 * Payment Method Service for Guide
 * Handles guide's saved payment methods (for any platform fees)
 */

import { PaymentMethod } from '../../models/PaymentMethod';
import { PaymentMethodType } from '../../types/enums';
import { GuidePaymentMethodDTO } from '../../types/dto/guide';
import { getMockGuideById } from '../../repositories/mockData/guides';
import {
  getMockPaymentMethods,
  getMockPaymentMethodById,
  addMockPaymentMethod,
  updateMockPaymentMethod,
  deleteMockPaymentMethod,
} from '../../repositories/mockData/stores';
import { generateId } from '../../utils/generators';
import { isValidCardNumber, isValidCardExpiry, isNonEmptyString } from '../../utils/validators';

/**
 * Custom error class for payment method errors
 */
export class GuidePaymentMethodError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'GuidePaymentMethodError';
  }
}

/**
 * Adds a new payment method for a guide
 * @param guideId - Guide ID
 * @param data - Payment method data
 * @returns Created payment method
 */
export async function addPaymentMethod(
  guideId: string,
  data: GuidePaymentMethodDTO
): Promise<PaymentMethod> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuidePaymentMethodError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Validate card number
  if (!isValidCardNumber(data.cardNumber)) {
    throw new GuidePaymentMethodError('Invalid card number', 'INVALID_CARD');
  }

  // Validate expiry
  if (!isValidCardExpiry(data.expiryMonth, data.expiryYear)) {
    throw new GuidePaymentMethodError('Invalid or expired card', 'INVALID_EXPIRY');
  }

  // Validate cardholder name
  if (!isNonEmptyString(data.cardholderName)) {
    throw new GuidePaymentMethodError('Cardholder name is required', 'INVALID_NAME');
  }

  // Get existing payment methods for this guide
  // Note: PaymentMethod model uses touristId, but we're reusing it for guides
  const existingMethods = getMockPaymentMethods().filter(
    (pm) => pm.touristId === guideId
  );

  // If this is first method or marked as default, make it default
  const isDefault = existingMethods.length === 0 || data.isDefault;

  // If setting as default, unset other defaults
  if (isDefault) {
    for (const method of existingMethods) {
      if (method.isDefault) {
        updateMockPaymentMethod(method.id, { isDefault: false });
      }
    }
  }

  const paymentMethod: PaymentMethod = {
    id: generateId(),
    touristId: guideId, // Reusing touristId field for guide
    type: data.type,
    lastFourDigits: data.cardNumber.slice(-4),
    expiryDate: `${data.expiryMonth}/${data.expiryYear.slice(-2)}`,
    isDefault: isDefault ?? false,
    cardholderName: data.cardholderName,
    createdAt: new Date(),
  };

  addMockPaymentMethod(paymentMethod);

  return paymentMethod;
}

/**
 * Gets all payment methods for a guide
 * @param guideId - Guide ID
 * @returns List of payment methods
 */
export async function getPaymentMethods(guideId: string): Promise<PaymentMethod[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuidePaymentMethodError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  return getMockPaymentMethods().filter((pm) => pm.touristId === guideId);
}

/**
 * Removes a payment method
 * @param guideId - Guide ID
 * @param paymentMethodId - Payment method ID
 */
export async function removePaymentMethod(guideId: string, paymentMethodId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuidePaymentMethodError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const paymentMethod = getMockPaymentMethodById(paymentMethodId);
  if (!paymentMethod) {
    throw new GuidePaymentMethodError('Payment method not found', 'NOT_FOUND');
  }

  if (paymentMethod.touristId !== guideId) {
    throw new GuidePaymentMethodError('Unauthorized: This is not your payment method', 'UNAUTHORIZED');
  }

  // Get existing methods
  const existingMethods = getMockPaymentMethods().filter(
    (pm) => pm.touristId === guideId
  );

  // If deleting default and there are other methods, set another as default
  if (paymentMethod.isDefault && existingMethods.length > 1) {
    const otherMethod = existingMethods.find((m) => m.id !== paymentMethodId);
    if (otherMethod) {
      updateMockPaymentMethod(otherMethod.id, { isDefault: true });
    }
  }

  const deleted = deleteMockPaymentMethod(paymentMethodId);
  if (!deleted) {
    throw new GuidePaymentMethodError('Failed to remove payment method', 'DELETE_FAILED');
  }
}

/**
 * Sets a payment method as default
 * @param guideId - Guide ID
 * @param paymentMethodId - Payment method ID
 */
export async function setDefaultPaymentMethod(
  guideId: string,
  paymentMethodId: string
): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuidePaymentMethodError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const paymentMethod = getMockPaymentMethodById(paymentMethodId);
  if (!paymentMethod) {
    throw new GuidePaymentMethodError('Payment method not found', 'NOT_FOUND');
  }

  if (paymentMethod.touristId !== guideId) {
    throw new GuidePaymentMethodError('Unauthorized: This is not your payment method', 'UNAUTHORIZED');
  }

  if (paymentMethod.isDefault) {
    return; // Already default
  }

  // Unset current default
  const existingMethods = getMockPaymentMethods().filter(
    (pm) => pm.touristId === guideId
  );

  for (const method of existingMethods) {
    if (method.isDefault) {
      updateMockPaymentMethod(method.id, { isDefault: false });
    }
  }

  // Set new default
  updateMockPaymentMethod(paymentMethodId, { isDefault: true });
}
