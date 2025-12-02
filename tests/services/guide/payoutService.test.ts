/**
 * Tests for Guide Payout Service
 */

import {
  requestWithdrawal,
  getWithdrawalHistory,
  getWithdrawalStatus,
  cancelWithdrawalRequest,
  PayoutError,
} from '../../../src/services/guide/payoutService';
import { resetMockGuides, addMockGuide } from '../../../src/repositories/mockData/guides';
import {
  resetMockGuideStores,
  addMockGuideEarnings,
  addMockGuideBankAccount,
  getMockWithdrawalRequestsByGuide,
  getMockGuideEarnings,
  addMockWithdrawalRequest,
} from '../../../src/repositories/mockData/guideStores';
import { WithdrawalStatus } from '../../../src/models/WithdrawalRequest';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole, Currency } from '../../../src/types/enums';
import { PLATFORM } from '../../../src/config/constants';

describe('Guide Payout Service', () => {
  const testGuideId = 'guide-payout-001';

  const testGuide = {
    id: testGuideId,
    email: 'payout.guide@test.com',
    phone: '+966501234567',
    password: 'hashed_password',
    role: UserRole.GUIDE,
    firstName: 'Payout',
    lastName: 'Guide',
    bio: 'Test guide for payout',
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

  beforeEach(() => {
    resetMockGuides();
    resetMockGuideStores();
    addMockGuide(testGuide as any);
    
    // Add earnings for the guide
    addMockGuideEarnings({
      guideId: testGuideId,
      totalEarnings: 10000,
      pendingEarnings: 2000,
      availableBalance: 5000,
      totalWithdrawn: 3000,
      platformFeePercentage: 15,
      currency: Currency.SAR,
    });

    // Add verified bank account
    addMockGuideBankAccount({
      id: 'bank-payout-001',
      guideId: testGuideId,
      iban: 'SA0380000000608010167519',
      bankName: 'Al Rajhi Bank',
      accountHolderName: 'Payout Guide',
      isDefault: true,
      isVerified: true,
      createdAt: new Date(),
    });
  });

  describe('requestWithdrawal', () => {
    it('should create withdrawal request successfully', async () => {
      const withdrawal = await requestWithdrawal(testGuideId, {
        amount: 1000,
        bankAccountId: 'bank-payout-001',
      });

      expect(withdrawal).toBeDefined();
      expect(withdrawal.amount).toBe(1000);
      expect(withdrawal.status).toBe(WithdrawalStatus.PENDING);
      expect(withdrawal.guideId).toBe(testGuideId);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        requestWithdrawal('non-existent', {
          amount: 1000,
          bankAccountId: 'bank-payout-001',
        })
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error when amount is below minimum', async () => {
      await expect(
        requestWithdrawal(testGuideId, {
          amount: PLATFORM.MINIMUM_WITHDRAWAL - 1,
          bankAccountId: 'bank-payout-001',
        })
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error for insufficient balance', async () => {
      await expect(
        requestWithdrawal(testGuideId, {
          amount: 10000, // More than available balance
          bankAccountId: 'bank-payout-001',
        })
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error for non-existent bank account', async () => {
      await expect(
        requestWithdrawal(testGuideId, {
          amount: 1000,
          bankAccountId: 'non-existent-bank',
        })
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error for unverified bank account', async () => {
      addMockGuideBankAccount({
        id: 'bank-unverified-001',
        guideId: testGuideId,
        iban: 'SA0380000000608010167520',
        bankName: 'Test Bank',
        accountHolderName: 'Payout Guide',
        isDefault: false,
        isVerified: false,
        createdAt: new Date(),
      });

      await expect(
        requestWithdrawal(testGuideId, {
          amount: 1000,
          bankAccountId: 'bank-unverified-001',
        })
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error when pending withdrawal exists', async () => {
      // Create a pending withdrawal first
      await requestWithdrawal(testGuideId, {
        amount: 500,
        bankAccountId: 'bank-payout-001',
      });

      // Try to create another
      await expect(
        requestWithdrawal(testGuideId, {
          amount: 500,
          bankAccountId: 'bank-payout-001',
        })
      ).rejects.toThrow(PayoutError);
    });

    it('should deduct from available balance', async () => {
      await requestWithdrawal(testGuideId, {
        amount: 1000,
        bankAccountId: 'bank-payout-001',
      });

      const earnings = getMockGuideEarnings(testGuideId);
      expect(earnings?.availableBalance).toBe(4000); // 5000 - 1000
    });

    it('should throw error for bank account belonging to different guide', async () => {
      addMockGuideBankAccount({
        id: 'bank-other-001',
        guideId: 'other-guide-id',
        iban: 'SA0380000000608010167530',
        bankName: 'Other Bank',
        accountHolderName: 'Other Guide',
        isDefault: true,
        isVerified: true,
        createdAt: new Date(),
      });

      await expect(
        requestWithdrawal(testGuideId, {
          amount: 1000,
          bankAccountId: 'bank-other-001',
        })
      ).rejects.toThrow(PayoutError);
    });
  });

  describe('getWithdrawalHistory', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-hist-001',
        guideId: testGuideId,
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Payout Guide',
        status: WithdrawalStatus.COMPLETED,
        requestedAt: new Date('2024-01-05'),
        processedAt: new Date('2024-01-08'),
      });
      addMockWithdrawalRequest({
        id: 'wd-hist-002',
        guideId: testGuideId,
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Payout Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date('2024-01-15'),
      });
    });

    it('should return withdrawal history for guide', async () => {
      const history = await getWithdrawalHistory(testGuideId);
      expect(history.length).toBe(2);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getWithdrawalHistory('non-existent')).rejects.toThrow(
        PayoutError
      );
    });

    it('should sort by date descending', async () => {
      const history = await getWithdrawalHistory(testGuideId);
      
      // Most recent should be first
      expect(new Date(history[0].requestedAt).getTime())
        .toBeGreaterThanOrEqual(new Date(history[1].requestedAt).getTime());
    });
  });

  describe('getWithdrawalStatus', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-status-001',
        guideId: testGuideId,
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Payout Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });
    });

    it('should return withdrawal status', async () => {
      const withdrawal = await getWithdrawalStatus(testGuideId, 'wd-status-001');
      
      expect(withdrawal).toBeDefined();
      expect(withdrawal.id).toBe('wd-status-001');
      expect(withdrawal.status).toBe(WithdrawalStatus.PENDING);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        getWithdrawalStatus('non-existent', 'wd-status-001')
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error for non-existent withdrawal', async () => {
      await expect(
        getWithdrawalStatus(testGuideId, 'non-existent')
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error when withdrawal belongs to different guide', async () => {
      addMockWithdrawalRequest({
        id: 'wd-other-001',
        guideId: 'other-guide',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167530',
        bankName: 'Other Bank',
        accountHolderName: 'Other Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });

      await expect(
        getWithdrawalStatus(testGuideId, 'wd-other-001')
      ).rejects.toThrow(PayoutError);
    });
  });

  describe('cancelWithdrawalRequest', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-cancel-001',
        guideId: testGuideId,
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Payout Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });
    });

    it('should cancel pending withdrawal request', async () => {
      await cancelWithdrawalRequest(testGuideId, 'wd-cancel-001');

      const withdrawal = await getWithdrawalStatus(testGuideId, 'wd-cancel-001');
      expect(withdrawal.status).toBe(WithdrawalStatus.CANCELLED);
    });

    it('should restore available balance', async () => {
      const earningsBefore = getMockGuideEarnings(testGuideId);
      const balanceBefore = earningsBefore?.availableBalance || 0;

      await cancelWithdrawalRequest(testGuideId, 'wd-cancel-001');

      const earningsAfter = getMockGuideEarnings(testGuideId);
      expect(earningsAfter?.availableBalance).toBe(balanceBefore + 1000);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        cancelWithdrawalRequest('non-existent', 'wd-cancel-001')
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error for non-existent withdrawal', async () => {
      await expect(
        cancelWithdrawalRequest(testGuideId, 'non-existent')
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error when withdrawal belongs to different guide', async () => {
      addMockWithdrawalRequest({
        id: 'wd-other-cancel',
        guideId: 'other-guide',
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167530',
        bankName: 'Other Bank',
        accountHolderName: 'Other Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });

      await expect(
        cancelWithdrawalRequest(testGuideId, 'wd-other-cancel')
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error for non-pending withdrawal', async () => {
      addMockWithdrawalRequest({
        id: 'wd-processing',
        guideId: testGuideId,
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Payout Guide',
        status: WithdrawalStatus.PROCESSING,
        requestedAt: new Date(),
      });

      await expect(
        cancelWithdrawalRequest(testGuideId, 'wd-processing')
      ).rejects.toThrow(PayoutError);
    });

    it('should throw error for completed withdrawal', async () => {
      addMockWithdrawalRequest({
        id: 'wd-completed',
        guideId: testGuideId,
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Payout Guide',
        status: WithdrawalStatus.COMPLETED,
        requestedAt: new Date(),
        processedAt: new Date(),
      });

      await expect(
        cancelWithdrawalRequest(testGuideId, 'wd-completed')
      ).rejects.toThrow(PayoutError);
    });
  });
});
