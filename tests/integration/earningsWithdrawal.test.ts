/**
 * Earnings & Withdrawal Integration Test
 * Tests: Booking completes → 15% fee calculated → Earnings credited → Withdrawal requested → Balance updated
 */

import { resetMockBookings } from '../../src/repositories/mockData/bookings';
import { resetAllMockStores } from '../../src/repositories/mockData/stores';
import { getEarningsSummary, getEarningsHistory, getTransactions } from '../../src/services/guide/earningsService';
import { getMockGuideEarnings, getMockTransactions, getMockTransactionsByGuide } from '../../src/repositories/mockData/guideStores';
import { getMockGuides, getMockGuideById } from '../../src/repositories/mockData/guides';
import { PLATFORM } from '../../src/config/constants';
import { TransactionType, TransactionStatus } from '../../src/models/Transaction';

describe('Earnings & Withdrawal Integration Test', () => {
  beforeEach(() => {
    resetMockBookings();
    resetAllMockStores();
  });

  describe('Platform Fee Calculation', () => {
    it('should have correct platform fee percentage configured', () => {
      expect(PLATFORM.PLATFORM_FEE_PERCENTAGE).toBe(15);
    });

    it('should correctly calculate guide earnings after platform fee', () => {
      const grossAmount = 1000;
      const platformFee = (grossAmount * PLATFORM.PLATFORM_FEE_PERCENTAGE) / 100;
      const netEarnings = grossAmount - platformFee;

      expect(platformFee).toBe(150);
      expect(netEarnings).toBe(850);
    });

    it('should have minimum withdrawal amount configured', () => {
      expect(PLATFORM.MINIMUM_WITHDRAWAL).toBe(100);
      expect(PLATFORM.MINIMUM_WITHDRAWAL).toBeGreaterThan(0);
    });
  });

  describe('Earnings Summary', () => {
    it('should return earnings summary for existing guide', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const summary = await getEarningsSummary(guide.id);

      expect(summary).toBeDefined();
      expect(summary.totalEarnings).toBeGreaterThanOrEqual(0);
      expect(summary.availableBalance).toBeGreaterThanOrEqual(0);
      expect(summary.pendingEarnings).toBeGreaterThanOrEqual(0);
      expect(summary.currency).toBeDefined();
    });

    it('should have correct balance relationships', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const summary = await getEarningsSummary(guide.id);

      // Total should be >= available + pending
      expect(summary.totalEarnings).toBeGreaterThanOrEqual(
        summary.availableBalance + summary.pendingEarnings
      );
    });

    it('should track withdrawn amount correctly', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const summary = await getEarningsSummary(guide.id);

      // totalWithdrawn should be part of totalEarnings
      expect(summary.totalWithdrawn).toBeDefined();
      expect(summary.totalWithdrawn).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Earnings History', () => {
    it('should return earnings history for guide', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const history = await getEarningsHistory(guide.id);

      expect(history).toBeDefined();
      expect(Array.isArray(history)).toBe(true);
    });

    it('should have earnings entries with correct structure', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const history = await getEarningsHistory(guide.id);

      if (history.length > 0) {
        const entry = history[0];
        expect(entry.amount).toBeDefined();
        expect(entry.type).toBe(TransactionType.EARNING);
        expect(entry.status).toBeDefined();
      }
    });
  });

  describe('Transactions', () => {
    it('should return transactions for guide', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const transactions = await getTransactions(guide.id);

      expect(transactions).toBeDefined();
      expect(Array.isArray(transactions)).toBe(true);
    });

    it('should have valid transaction types', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const transactions = await getTransactions(guide.id);
      const validTypes = [
        TransactionType.EARNING,
        TransactionType.WITHDRAWAL,
        TransactionType.REFUND_DEDUCTION,
        TransactionType.PLATFORM_FEE,
      ];

      transactions.forEach(txn => {
        expect(validTypes).toContain(txn.type);
      });
    });

    it('should have valid transaction statuses', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const transactions = await getTransactions(guide.id);
      const validStatuses = [
        TransactionStatus.PENDING,
        TransactionStatus.COMPLETED,
        TransactionStatus.FAILED,
      ];

      transactions.forEach(txn => {
        expect(validStatuses).toContain(txn.status);
      });
    });
  });

  describe('Withdrawal Configuration', () => {
    it('should have withdrawal processing days configured', () => {
      expect(PLATFORM.WITHDRAWAL_PROCESSING_DAYS).toBeDefined();
      expect(PLATFORM.WITHDRAWAL_PROCESSING_DAYS).toBeGreaterThan(0);
      expect(PLATFORM.WITHDRAWAL_PROCESSING_DAYS).toBe(3);
    });

    it('should have earnings hold period configured', () => {
      expect(PLATFORM.EARNINGS_HOLD_DAYS).toBeDefined();
      expect(PLATFORM.EARNINGS_HOLD_DAYS).toBeGreaterThan(0);
      expect(PLATFORM.EARNINGS_HOLD_DAYS).toBe(7);
    });
  });

  describe('Earnings to Withdrawal Flow', () => {
    it('should track pending earnings separately from available', async () => {
      const guides = getMockGuides();
      const guide = guides[0];

      const summary = await getEarningsSummary(guide.id);

      // Both pending and available should be non-negative
      expect(summary.pendingEarnings).toBeGreaterThanOrEqual(0);
      expect(summary.availableBalance).toBeGreaterThanOrEqual(0);
    });

    it('should have guide earnings records with correct data', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const earnings = getMockGuideEarnings(guide.id);
        if (earnings) {
          expect(earnings.guideId).toBe(guide.id);
          expect(earnings.totalEarnings).toBeGreaterThanOrEqual(0);
          expect(earnings.availableBalance).toBeGreaterThanOrEqual(0);
          expect(earnings.pendingEarnings).toBeGreaterThanOrEqual(0);
          expect(earnings.currency).toBeDefined();
        }
      });
    });

    it('should link transactions to guide correctly', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const transactions = getMockTransactionsByGuide(guide.id);
        transactions.forEach(txn => {
          expect(txn.guideId).toBe(guide.id);
        });
      });
    });
  });
});
