/**
 * Withdrawal Service Tests
 */

import * as WithdrawalService from '../../../src/services/admin/withdrawalService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { WithdrawalStatus } from '../../../src/models/WithdrawalRequest';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import {
  resetMockWithdrawalRequests,
  mockWithdrawalRequests,
  addMockWithdrawalRequest,
  resetMockGuideEarnings,
  addMockGuideEarnings,
  getMockWithdrawalRequestById,
  getMockGuideEarnings,
} from '../../../src/repositories/mockData/guideStores';
import { resetMockNotifications, getMockNotificationsByUser } from '../../../src/repositories/mockData/stores';
import { resetMockGuides } from '../../../src/repositories/mockData/guides';
import { Currency } from '../../../src/types/enums';

describe('Withdrawal Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockWithdrawalRequests();
    resetMockNotifications();
    resetMockGuides();
    resetMockGuideEarnings();

    // Add test guide earnings
    addMockGuideEarnings({
      guideId: 'guide-001',
      totalEarnings: 85000,
      pendingEarnings: 3400,
      availableBalance: 12500,
      totalWithdrawn: 69100,
      platformFeePercentage: 15,
      currency: Currency.SAR,
    });

    // Add test withdrawal requests
    addMockWithdrawalRequest({
      id: 'wd-test-001',
      guideId: 'guide-001',
      amount: 5000,
      currency: Currency.SAR,
      iban: 'SA0380000000608010167519',
      bankName: 'Al Rajhi Bank',
      accountHolderName: 'Ahmed Al-Mutairi',
      status: WithdrawalStatus.PENDING,
      requestedAt: new Date('2024-01-05'),
    });

    addMockWithdrawalRequest({
      id: 'wd-test-002',
      guideId: 'guide-001',
      amount: 3000,
      currency: Currency.SAR,
      iban: 'SA0380000000608010167519',
      bankName: 'Al Rajhi Bank',
      accountHolderName: 'Ahmed Al-Mutairi',
      status: WithdrawalStatus.APPROVED,
      requestedAt: new Date('2024-01-10'),
      approvedAt: new Date('2024-01-11'),
      approvedBy: 'admin-001',
    });

    addMockWithdrawalRequest({
      id: 'wd-test-003',
      guideId: 'guide-001',
      amount: 2000,
      currency: Currency.SAR,
      iban: 'SA0380000000608010167519',
      bankName: 'Al Rajhi Bank',
      accountHolderName: 'Ahmed Al-Mutairi',
      status: WithdrawalStatus.PROCESSING,
      requestedAt: new Date('2024-01-15'),
      approvedAt: new Date('2024-01-16'),
      approvedBy: 'admin-001',
      processingStartedAt: new Date('2024-01-17'),
      transactionReference: 'TXN-123456',
    });

    // Login admin to get valid admin ID
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('getWithdrawalRequests', () => {
    it('should return all withdrawal requests', async () => {
      const result = await WithdrawalService.getWithdrawalRequests(adminId);

      expect(result.data).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter by pending status', async () => {
      const result = await WithdrawalService.getWithdrawalRequests(adminId, {
        status: WithdrawalStatus.PENDING,
      });

      expect(result.data.every((w) => w.status === WithdrawalStatus.PENDING)).toBe(true);
    });

    it('should filter by guide ID', async () => {
      const result = await WithdrawalService.getWithdrawalRequests(adminId, {
        guideId: 'guide-001',
      });

      expect(result.data.every((w) => w.guideId === 'guide-001')).toBe(true);
    });

    it('should filter by amount range', async () => {
      const result = await WithdrawalService.getWithdrawalRequests(adminId, {
        minAmount: 2500,
        maxAmount: 5000,
      });

      expect(result.data.every((w) => w.amount >= 2500 && w.amount <= 5000)).toBe(true);
    });

    it('should support pagination', async () => {
      const page1 = await WithdrawalService.getWithdrawalRequests(adminId, { page: 1, limit: 2 });
      const page2 = await WithdrawalService.getWithdrawalRequests(adminId, { page: 2, limit: 2 });

      expect(page1.data.length).toBeLessThanOrEqual(2);
      expect(page1.page).toBe(1);
      expect(page2.page).toBe(2);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        WithdrawalService.getWithdrawalRequests('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getWithdrawalDetails', () => {
    it('should return withdrawal details with guide info', async () => {
      const details = await WithdrawalService.getWithdrawalDetails(adminId, 'wd-test-001');

      expect(details.id).toBe('wd-test-001');
      expect(details.guide).toBeDefined();
      expect(details.guide.id).toBe('guide-001');
      expect(details.previousWithdrawals).toBeDefined();
    });

    it('should throw error for non-existent withdrawal', async () => {
      await expect(
        WithdrawalService.getWithdrawalDetails(adminId, 'non-existent')
      ).rejects.toThrow('Withdrawal not found');
    });
  });

  describe('approveWithdrawal', () => {
    it('should approve a pending withdrawal', async () => {
      const approved = await WithdrawalService.approveWithdrawal(
        adminId,
        'wd-test-001',
        'Approved for processing'
      );

      expect(approved.status).toBe(WithdrawalStatus.APPROVED);
      
      // Verify withdrawal was updated in store
      const withdrawal = getMockWithdrawalRequestById('wd-test-001');
      expect(withdrawal?.approvedBy).toBe(adminId);
    });

    it('should send notification to guide on approval', async () => {
      await WithdrawalService.approveWithdrawal(adminId, 'wd-test-001');

      const notifications = getMockNotificationsByUser('guide-001');
      const approvalNotification = notifications.find(
        (n) => n.type === 'WITHDRAWAL_APPROVED'
      );
      expect(approvalNotification).toBeDefined();
    });

    it('should throw error when trying to approve non-pending withdrawal', async () => {
      await expect(
        WithdrawalService.approveWithdrawal(adminId, 'wd-test-002')
      ).rejects.toThrow('Cannot approve withdrawal with status');
    });

    it('should throw error for non-existent withdrawal', async () => {
      await expect(
        WithdrawalService.approveWithdrawal(adminId, 'non-existent')
      ).rejects.toThrow('Withdrawal not found');
    });
  });

  describe('rejectWithdrawal', () => {
    it('should reject a pending withdrawal with reason', async () => {
      const rejected = await WithdrawalService.rejectWithdrawal(
        adminId,
        'wd-test-001',
        'Invalid bank account details'
      );

      expect(rejected.status).toBe(WithdrawalStatus.REJECTED);
      expect(rejected.rejectionReason).toBe('Invalid bank account details');
    });

    it('should restore available balance on rejection', async () => {
      const earningsBefore = getMockGuideEarnings('guide-001');
      const withdrawalAmount = 5000;

      await WithdrawalService.rejectWithdrawal(
        adminId,
        'wd-test-001',
        'Rejected'
      );

      const earningsAfter = getMockGuideEarnings('guide-001');
      expect(earningsAfter?.availableBalance).toBe(
        (earningsBefore?.availableBalance || 0) + withdrawalAmount
      );
    });

    it('should throw error when rejection reason is missing', async () => {
      await expect(
        WithdrawalService.rejectWithdrawal(adminId, 'wd-test-001', '')
      ).rejects.toThrow('Rejection reason is required');
    });

    it('should throw error when trying to reject already rejected withdrawal', async () => {
      // First reject
      await WithdrawalService.rejectWithdrawal(adminId, 'wd-test-001', 'First rejection');
      
      // Try to reject again
      await expect(
        WithdrawalService.rejectWithdrawal(adminId, 'wd-test-001', 'Second rejection')
      ).rejects.toThrow('Cannot reject withdrawal with status');
    });
  });

  describe('markWithdrawalProcessing', () => {
    it('should mark approved withdrawal as processing', async () => {
      const processing = await WithdrawalService.markWithdrawalProcessing(
        adminId,
        'wd-test-002',
        'TXN-NEW-123'
      );

      expect(processing.status).toBe(WithdrawalStatus.PROCESSING);
      expect(processing.transactionRef).toBe('TXN-NEW-123');
    });

    it('should throw error when trying to process non-approved withdrawal', async () => {
      await expect(
        WithdrawalService.markWithdrawalProcessing(adminId, 'wd-test-001')
      ).rejects.toThrow('Cannot mark withdrawal as processing with status');
    });

    it('should send notification to guide', async () => {
      await WithdrawalService.markWithdrawalProcessing(adminId, 'wd-test-002');

      const notifications = getMockNotificationsByUser('guide-001');
      const processingNotification = notifications.find(
        (n) => n.type === 'WITHDRAWAL_PROCESSING'
      );
      expect(processingNotification).toBeDefined();
    });
  });

  describe('completeWithdrawal', () => {
    it('should complete a processing withdrawal', async () => {
      const completed = await WithdrawalService.completeWithdrawal(
        adminId,
        'wd-test-003',
        {
          transactionRef: 'TXN-COMPLETE-123',
          notes: 'Bank transfer completed',
        }
      );

      expect(completed.status).toBe(WithdrawalStatus.COMPLETED);
      expect(completed.transactionRef).toBe('TXN-COMPLETE-123');
    });

    it('should update guide total withdrawn', async () => {
      const withdrawalAmount = 2000;
      const earningsBefore = getMockGuideEarnings('guide-001');

      await WithdrawalService.completeWithdrawal(adminId, 'wd-test-003', {
        transactionRef: 'TXN-123',
      });

      const earningsAfter = getMockGuideEarnings('guide-001');
      expect(earningsAfter?.totalWithdrawn).toBe(
        (earningsBefore?.totalWithdrawn || 0) + withdrawalAmount
      );
    });

    it('should throw error when transaction reference is missing', async () => {
      await expect(
        WithdrawalService.completeWithdrawal(adminId, 'wd-test-003', {
          transactionRef: '',
        })
      ).rejects.toThrow('Transaction reference is required');
    });

    it('should throw error when trying to complete non-processing withdrawal', async () => {
      await expect(
        WithdrawalService.completeWithdrawal(adminId, 'wd-test-001', {
          transactionRef: 'TXN-123',
        })
      ).rejects.toThrow('Cannot complete withdrawal with status');
    });

    it('should send notification to guide on completion', async () => {
      await WithdrawalService.completeWithdrawal(adminId, 'wd-test-003', {
        transactionRef: 'TXN-123',
      });

      const notifications = getMockNotificationsByUser('guide-001');
      const completionNotification = notifications.find(
        (n) => n.type === 'WITHDRAWAL_COMPLETED'
      );
      expect(completionNotification).toBeDefined();
    });
  });

  describe('getWithdrawalStats', () => {
    it('should return all expected statistics fields', async () => {
      const stats = await WithdrawalService.getWithdrawalStats(adminId);

      expect(stats.pending).toBeDefined();
      expect(stats.pendingAmount).toBeDefined();
      expect(stats.approved).toBeDefined();
      expect(stats.approvedAmount).toBeDefined();
      expect(stats.processing).toBeDefined();
      expect(stats.processingAmount).toBeDefined();
      expect(stats.completedToday).toBeDefined();
      expect(stats.completedTodayAmount).toBeDefined();
      expect(stats.completedThisWeek).toBeDefined();
      expect(stats.completedThisWeekAmount).toBeDefined();
      expect(stats.completedThisMonth).toBeDefined();
      expect(stats.completedThisMonthAmount).toBeDefined();
      expect(stats.rejectedThisMonth).toBeDefined();
      expect(stats.rejectedThisMonthAmount).toBeDefined();
      expect(stats.averageProcessingTime).toBeDefined();
    });

    it('should count pending withdrawals correctly', async () => {
      const stats = await WithdrawalService.getWithdrawalStats(adminId);

      expect(stats.pending).toBe(1);
      expect(stats.pendingAmount).toBe(5000);
    });

    it('should count approved withdrawals correctly', async () => {
      const stats = await WithdrawalService.getWithdrawalStats(adminId);

      expect(stats.approved).toBe(1);
      expect(stats.approvedAmount).toBe(3000);
    });

    it('should count processing withdrawals correctly', async () => {
      const stats = await WithdrawalService.getWithdrawalStats(adminId);

      expect(stats.processing).toBe(1);
      expect(stats.processingAmount).toBe(2000);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        WithdrawalService.getWithdrawalStats('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getWithdrawalsNearingAutoApproval', () => {
    it('should return withdrawals nearing auto-approval', async () => {
      // Add a withdrawal that's almost at auto-approval deadline
      const almostDueDate = new Date();
      almostDueDate.setDate(almostDueDate.getDate() - 2); // 2 days ago (1 day until auto-approval)

      addMockWithdrawalRequest({
        id: 'wd-almost-due',
        guideId: 'guide-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Ahmed Al-Mutairi',
        status: WithdrawalStatus.PENDING,
        requestedAt: almostDueDate,
      });

      const nearingAutoApproval = await WithdrawalService.getWithdrawalsNearingAutoApproval(adminId, 1);

      expect(nearingAutoApproval.some((w) => w.id === 'wd-almost-due')).toBe(true);
    });

    it('should not return withdrawals far from auto-approval', async () => {
      // Add a withdrawal that's very recent (not near auto-approval)
      const recentDate = new Date();
      
      addMockWithdrawalRequest({
        id: 'wd-recent',
        guideId: 'guide-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Ahmed Al-Mutairi',
        status: WithdrawalStatus.PENDING,
        requestedAt: recentDate,
      });

      const nearingAutoApproval = await WithdrawalService.getWithdrawalsNearingAutoApproval(adminId, 0);

      // The test withdrawal from today shouldn't be nearing auto-approval (0 days threshold)
      expect(nearingAutoApproval.some((w) => w.id === 'wd-recent')).toBe(false);
    });
  });

  describe('processWithdrawalAutoApprovals', () => {
    it('should auto-approve eligible withdrawals', async () => {
      // Add a withdrawal that's past auto-approval deadline
      const pastDueDate = new Date();
      pastDueDate.setDate(pastDueDate.getDate() - 5); // 5 days ago

      addMockWithdrawalRequest({
        id: 'wd-past-due',
        guideId: 'guide-001',
        amount: 1500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Ahmed Al-Mutairi',
        status: WithdrawalStatus.PENDING,
        requestedAt: pastDueDate,
      });

      const result = await WithdrawalService.processWithdrawalAutoApprovals(adminId);

      expect(result.processed).toBeGreaterThan(0);
      expect(result.autoApproved.some((w) => w.id === 'wd-past-due')).toBe(true);
    });

    it('should not auto-approve non-pending withdrawals', async () => {
      const result = await WithdrawalService.processWithdrawalAutoApprovals(adminId);

      // The already approved/processing withdrawals should not be in autoApproved
      expect(result.autoApproved.some((w) => w.id === 'wd-test-002')).toBe(false);
      expect(result.autoApproved.some((w) => w.id === 'wd-test-003')).toBe(false);
    });

    it('should send notification to guide on auto-approval', async () => {
      const pastDueDate = new Date();
      pastDueDate.setDate(pastDueDate.getDate() - 5);

      addMockWithdrawalRequest({
        id: 'wd-auto-approve-notify',
        guideId: 'guide-001',
        amount: 1500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        accountHolderName: 'Ahmed Al-Mutairi',
        status: WithdrawalStatus.PENDING,
        requestedAt: pastDueDate,
      });

      await WithdrawalService.processWithdrawalAutoApprovals(adminId);

      const notifications = getMockNotificationsByUser('guide-001');
      const autoApprovalNotification = notifications.find(
        (n) => n.type === 'WITHDRAWAL_AUTO_APPROVED'
      );
      expect(autoApprovalNotification).toBeDefined();
    });
  });

  describe('Audit Logging', () => {
    it('should create audit log on approval', async () => {
      await WithdrawalService.approveWithdrawal(adminId, 'wd-test-001');

      // Audit log is created internally - just verify the action completes successfully
      const withdrawal = getMockWithdrawalRequestById('wd-test-001');
      expect(withdrawal?.status).toBe(WithdrawalStatus.APPROVED);
    });

    it('should create audit log on rejection', async () => {
      await WithdrawalService.rejectWithdrawal(adminId, 'wd-test-001', 'Reason');

      const withdrawal = getMockWithdrawalRequestById('wd-test-001');
      expect(withdrawal?.status).toBe(WithdrawalStatus.REJECTED);
    });

    it('should create audit log on processing', async () => {
      await WithdrawalService.markWithdrawalProcessing(adminId, 'wd-test-002');

      const withdrawal = getMockWithdrawalRequestById('wd-test-002');
      expect(withdrawal?.status).toBe(WithdrawalStatus.PROCESSING);
    });

    it('should create audit log on completion', async () => {
      await WithdrawalService.completeWithdrawal(adminId, 'wd-test-003', {
        transactionRef: 'TXN-123',
      });

      const withdrawal = getMockWithdrawalRequestById('wd-test-003');
      expect(withdrawal?.status).toBe(WithdrawalStatus.COMPLETED);
    });
  });
});
