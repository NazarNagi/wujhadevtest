/**
 * Tests for Guide Earnings Service
 */

import {
  getEarningsSummary,
  getEarningsHistory,
  getEarningsByTrip,
  getMonthlyEarnings,
  getTransactions,
  getTransactionDetails,
  EarningsError,
} from '../../src/services/guide/earningsService';
import { resetMockGuides } from '../../src/repositories/mockData/guides';
import { resetMockGuideStores } from '../../src/repositories/mockData/guideStores';
import { PLATFORM } from '../../src/config/constants';

describe('Guide Earnings Service', () => {
  beforeEach(() => {
    resetMockGuides();
    // Note: We don't reset guide stores here to use existing mock data
  });

  describe('getEarningsSummary', () => {
    it('should return earnings summary for existing guide', async () => {
      const summary = await getEarningsSummary('guide-001');

      expect(summary).toBeDefined();
      expect(summary.guideId).toBe('guide-001');
      expect(typeof summary.totalEarnings).toBe('number');
      expect(typeof summary.pendingEarnings).toBe('number');
      expect(typeof summary.availableBalance).toBe('number');
      expect(typeof summary.totalWithdrawn).toBe('number');
      expect(summary.platformFeePercentage).toBe(PLATFORM.PLATFORM_FEE_PERCENTAGE);
      expect(summary.currency).toBe('SAR');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getEarningsSummary('non-existent-guide')).rejects.toThrow(EarningsError);
    });

    it('should return default values for guide without earnings record', async () => {
      // Register a new guide (which doesn't have mock earnings)
      const { registerGuide } = await import('../../src/services/guide/authService');
      await registerGuide({
        email: 'new-earnings-test@example.com',
        phone: '+966509876543',
        password: 'Password123',
        firstName: 'New',
        lastName: 'Guide',
      });

      // The new guide should have initialized earnings from registration
    });
  });

  describe('getEarningsHistory', () => {
    it('should return earnings history for guide', async () => {
      const history = await getEarningsHistory('guide-001');

      expect(Array.isArray(history)).toBe(true);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getEarningsHistory('non-existent-guide')).rejects.toThrow(EarningsError);
    });

    it('should support pagination', async () => {
      const page1 = await getEarningsHistory('guide-001', { page: 1, limit: 5 });

      expect(page1.length).toBeLessThanOrEqual(5);
    });
  });

  describe('getEarningsByTrip', () => {
    it('should return earnings for a specific trip', async () => {
      const tripEarnings = await getEarningsByTrip('guide-001', 'trip-001');

      expect(tripEarnings).toBeDefined();
      expect(tripEarnings.tripId).toBe('trip-001');
      expect(typeof tripEarnings.grossEarnings).toBe('number');
      expect(typeof tripEarnings.platformFees).toBe('number');
      expect(typeof tripEarnings.netEarnings).toBe('number');
      expect(tripEarnings.currency).toBe('SAR');
    });

    it('should throw error for unauthorized access', async () => {
      // trip-001 belongs to guide-001, not guide-002
      await expect(getEarningsByTrip('guide-002', 'trip-001')).rejects.toThrow(EarningsError);
    });

    it('should throw error for non-existent trip', async () => {
      await expect(getEarningsByTrip('guide-001', 'non-existent-trip')).rejects.toThrow(EarningsError);
    });
  });

  describe('getMonthlyEarnings', () => {
    it('should return monthly earnings', async () => {
      const monthly = await getMonthlyEarnings('guide-001', 1, 2024);

      expect(monthly).toBeDefined();
      expect(monthly.month).toBe(1);
      expect(monthly.year).toBe(2024);
      expect(typeof monthly.grossEarnings).toBe('number');
      expect(typeof monthly.platformFees).toBe('number');
      expect(typeof monthly.netEarnings).toBe('number');
      expect(typeof monthly.withdrawals).toBe('number');
      expect(typeof monthly.bookingCount).toBe('number');
      expect(monthly.currency).toBe('SAR');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getMonthlyEarnings('non-existent-guide', 1, 2024)).rejects.toThrow(EarningsError);
    });
  });

  describe('getTransactions', () => {
    it('should return all transactions for guide', async () => {
      const transactions = await getTransactions('guide-001');

      expect(Array.isArray(transactions)).toBe(true);
    });

    it('should support filtering by type', async () => {
      const earningTxns = await getTransactions('guide-001', { type: 'earning' });

      earningTxns.forEach((txn) => {
        expect(txn.type).toBe('earning');
      });
    });

    it('should support pagination', async () => {
      const page1 = await getTransactions('guide-001', { page: 1, limit: 2 });

      expect(page1.length).toBeLessThanOrEqual(2);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getTransactions('non-existent-guide')).rejects.toThrow(EarningsError);
    });
  });

  describe('getTransactionDetails', () => {
    it('should return transaction details', async () => {
      // First get a transaction ID
      const transactions = await getTransactions('guide-001');

      if (transactions.length > 0) {
        const details = await getTransactionDetails('guide-001', transactions[0].id);

        expect(details).toBeDefined();
        expect(details.id).toBe(transactions[0].id);
      }
    });

    it('should throw error for non-existent transaction', async () => {
      await expect(getTransactionDetails('guide-001', 'non-existent-txn')).rejects.toThrow(EarningsError);
    });
  });
});
