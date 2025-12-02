/**
 * Tests for Guide Payment Method Service
 */

import {
  addPaymentMethod,
  getPaymentMethods,
  removePaymentMethod,
  setDefaultPaymentMethod,
  GuidePaymentMethodError,
} from '../../../src/services/guide/paymentMethodService';
import { resetMockGuides, addMockGuide } from '../../../src/repositories/mockData/guides';
import { resetAllMockStores, getMockPaymentMethods, addMockPaymentMethod } from '../../../src/repositories/mockData/stores';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole, PaymentMethodType } from '../../../src/types/enums';

describe('Guide Payment Method Service', () => {
  const testGuideId = 'guide-payment-001';

  const testGuide = {
    id: testGuideId,
    email: 'payment.guide@test.com',
    phone: '+966501234567',
    password: 'hashed_password',
    role: UserRole.GUIDE,
    firstName: 'Payment',
    lastName: 'Guide',
    bio: 'Test guide for payment methods',
    languages: ['English', 'Arabic'],
    specialties: ['City Tours'],
    hourlyRate: 200,
    rating: 4.5,
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    availableHours: {
      sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      friday: { isAvailable: false, slots: [] },
      saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
    },
    completedTours: 50,
    reviewCount: 25,
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const validPaymentMethodData = {
    type: PaymentMethodType.CARD,
    cardNumber: '4111111111111111',
    expiryMonth: '12',
    expiryYear: '2025',
    cardholderName: 'Payment Guide',
    isDefault: true,
  };

  beforeEach(() => {
    resetMockGuides();
    resetAllMockStores();
    addMockGuide(testGuide as any);
  });

  describe('addPaymentMethod', () => {
    it('should add payment method successfully', async () => {
      const method = await addPaymentMethod(testGuideId, validPaymentMethodData);

      expect(method).toBeDefined();
      expect(method.lastFourDigits).toBe('1111');
      expect(method.type).toBe(PaymentMethodType.CARD);
      expect(method.isDefault).toBe(true);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        addPaymentMethod('non-existent', validPaymentMethodData)
      ).rejects.toThrow(GuidePaymentMethodError);
    });

    it('should throw error for invalid card number', async () => {
      const invalidData = { ...validPaymentMethodData, cardNumber: '1234' };
      
      await expect(addPaymentMethod(testGuideId, invalidData)).rejects.toThrow(
        GuidePaymentMethodError
      );
    });

    it('should throw error for expired card', async () => {
      const expiredData = {
        ...validPaymentMethodData,
        expiryMonth: '01',
        expiryYear: '20', // 2-digit year format for year 2020 - should be rejected as expired
      };
      
      await expect(addPaymentMethod(testGuideId, expiredData)).rejects.toThrow(
        GuidePaymentMethodError
      );
    });

    it('should throw error for empty cardholder name', async () => {
      const invalidData = { ...validPaymentMethodData, cardholderName: '' };
      
      await expect(addPaymentMethod(testGuideId, invalidData)).rejects.toThrow(
        GuidePaymentMethodError
      );
    });

    it('should set first method as default automatically', async () => {
      const notDefaultData = { ...validPaymentMethodData, isDefault: false };
      const method = await addPaymentMethod(testGuideId, notDefaultData);

      expect(method.isDefault).toBe(true);
    });

    it('should unset other defaults when adding new default', async () => {
      await addPaymentMethod(testGuideId, validPaymentMethodData);
      
      const secondData = {
        ...validPaymentMethodData,
        cardNumber: '5500000000000004', // Different card
        isDefault: true,
      };
      await addPaymentMethod(testGuideId, secondData);

      const methods = await getPaymentMethods(testGuideId);
      const defaultMethods = methods.filter(m => m.isDefault);
      expect(defaultMethods.length).toBe(1);
    });

    it('should store expiry date in correct format', async () => {
      const method = await addPaymentMethod(testGuideId, validPaymentMethodData);
      expect(method.expiryDate).toBe('12/25');
    });
  });

  describe('getPaymentMethods', () => {
    it('should return all payment methods for guide', async () => {
      await addPaymentMethod(testGuideId, validPaymentMethodData);
      await addPaymentMethod(testGuideId, {
        ...validPaymentMethodData,
        cardNumber: '5500000000000004',
        isDefault: false,
      });

      const methods = await getPaymentMethods(testGuideId);
      expect(methods.length).toBe(2);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getPaymentMethods('non-existent')).rejects.toThrow(
        GuidePaymentMethodError
      );
    });

    it('should return empty array when no methods', async () => {
      const methods = await getPaymentMethods(testGuideId);
      expect(methods).toEqual([]);
    });
  });

  describe('removePaymentMethod', () => {
    let methodId: string;

    beforeEach(async () => {
      const method = await addPaymentMethod(testGuideId, validPaymentMethodData);
      methodId = method.id;

      // Add another method so we can remove the first one
      await addPaymentMethod(testGuideId, {
        ...validPaymentMethodData,
        cardNumber: '5500000000000004',
        isDefault: false,
      });
    });

    it('should remove payment method', async () => {
      await removePaymentMethod(testGuideId, methodId);

      const methods = await getPaymentMethods(testGuideId);
      expect(methods.find(m => m.id === methodId)).toBeUndefined();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(removePaymentMethod('non-existent', methodId)).rejects.toThrow(
        GuidePaymentMethodError
      );
    });

    it('should throw error for non-existent method', async () => {
      await expect(
        removePaymentMethod(testGuideId, 'non-existent')
      ).rejects.toThrow(GuidePaymentMethodError);
    });

    it('should throw error when method belongs to different user', async () => {
      const otherGuideId = 'other-guide-001';
      addMockGuide({
        ...testGuide,
        id: otherGuideId,
        email: 'other@test.com',
      } as any);

      await expect(removePaymentMethod(otherGuideId, methodId)).rejects.toThrow(
        GuidePaymentMethodError
      );
    });

    it('should set another method as default when removing default', async () => {
      await removePaymentMethod(testGuideId, methodId);

      const methods = await getPaymentMethods(testGuideId);
      const defaultMethods = methods.filter(m => m.isDefault);
      expect(defaultMethods.length).toBe(1);
    });
  });

  describe('setDefaultPaymentMethod', () => {
    let method1Id: string;
    let method2Id: string;

    beforeEach(async () => {
      const method1 = await addPaymentMethod(testGuideId, validPaymentMethodData);
      method1Id = method1.id;

      const method2 = await addPaymentMethod(testGuideId, {
        ...validPaymentMethodData,
        cardNumber: '5500000000000004',
        isDefault: false,
      });
      method2Id = method2.id;
    });

    it('should set payment method as default', async () => {
      await setDefaultPaymentMethod(testGuideId, method2Id);

      const methods = await getPaymentMethods(testGuideId);
      const newDefault = methods.find(m => m.id === method2Id);
      const oldDefault = methods.find(m => m.id === method1Id);

      expect(newDefault?.isDefault).toBe(true);
      expect(oldDefault?.isDefault).toBe(false);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        setDefaultPaymentMethod('non-existent', method2Id)
      ).rejects.toThrow(GuidePaymentMethodError);
    });

    it('should throw error for non-existent method', async () => {
      await expect(
        setDefaultPaymentMethod(testGuideId, 'non-existent')
      ).rejects.toThrow(GuidePaymentMethodError);
    });

    it('should throw error when method belongs to different user', async () => {
      const otherGuideId = 'other-guide-002';
      addMockGuide({
        ...testGuide,
        id: otherGuideId,
        email: 'other2@test.com',
      } as any);

      await expect(
        setDefaultPaymentMethod(otherGuideId, method1Id)
      ).rejects.toThrow(GuidePaymentMethodError);
    });

    it('should do nothing when method is already default', async () => {
      await setDefaultPaymentMethod(testGuideId, method1Id);

      const methods = await getPaymentMethods(testGuideId);
      const defaultMethods = methods.filter(m => m.isDefault);
      expect(defaultMethods.length).toBe(1);
      expect(defaultMethods[0].id).toBe(method1Id);
    });
  });
});
