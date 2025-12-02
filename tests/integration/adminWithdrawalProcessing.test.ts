/**
 * Admin Withdrawal Processing Integration Tests
 */

import * as AdminServices from '../../src/services/admin';
import * as GuideServices from '../../src/services/guide/payoutService';
import { WithdrawalStatus } from '../../src/models/WithdrawalRequest';
import { Currency } from '../../src/types/enums';
import { resetMockAdmins } from '../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../src/repositories/mockData/auditLogs';
import {
  resetMockWithdrawalRequests,
  addMockWithdrawalRequest,
  resetMockGuideEarnings,
  addMockGuideEarnings,
  addMockGuideBankAccount,
  resetMockGuideBankAccounts,
  getMockWithdrawalRequestById,
} from '../../src/repositories/mockData/guideStores';
import { resetMockNotifications, getMockNotificationsByUser } from '../../src/repositories/mockData/stores';
import { resetMockGuides, addMockGuide } from '../../src/repositories/mockData/guides';
import { UserRole } from '../../src/types/enums';
import { VerificationStatus } from '../../src/models/Guide';

describe('Admin Withdrawal Processing Flow', () => {
  const adminEmail = 'nazarzomrawi@outlook.com';
  const adminPassword = 'AlbahaDownTown0556242696*';
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockWithdrawalRequests();
    resetMockNotifications();
    resetMockGuides();
    resetMockGuideEarnings();
    resetMockGuideBankAccounts();

    // Add test guide
    addMockGuide({
      id: 'guide-test-001',
      email: 'test.guide@example.com',
      phone: '+966501234567',
      password: 'hashed_password',
      role: UserRole.GUIDE,
      firstName: 'Test',
      lastName: 'Guide',
      bio: 'Test guide bio',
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
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2024-01-01'),
    });

    // Add test guide earnings
    addMockGuideEarnings({
      guideId: 'guide-test-001',
      totalEarnings: 50000,
      pendingEarnings: 5000,
      availableBalance: 15000,
      totalWithdrawn: 30000,
      platformFeePercentage: 15,
      currency: Currency.SAR,
    });

    // Add test bank account
    addMockGuideBankAccount({
      id: 'bank-test-001',
      guideId: 'guide-test-001',
      iban: 'SA0380000000608010167599',
      bankName: 'Test Bank',
      accountHolderName: 'Test Guide',
      isDefault: true,
      isVerified: true,
      createdAt: new Date('2023-01-01'),
    });

    // Login admin
    const loginResult = await AdminServices.loginAdmin(adminEmail, adminPassword);
    adminId = loginResult.admin!.id;
  });

  describe('Viewing Withdrawal Requests', () => {
    beforeEach(() => {
      // Add test withdrawal requests
      addMockWithdrawalRequest({
        id: 'wd-int-001',
        guideId: 'guide-test-001',
        amount: 5000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date('2024-01-15'),
      });
    });

    it('should get all pending withdrawal requests', async () => {
      const withdrawals = await AdminServices.getWithdrawalRequests(adminId, {
        status: WithdrawalStatus.PENDING,
      });

      expect(withdrawals.data).toBeDefined();
      expect(withdrawals.data.length).toBeGreaterThan(0);
      expect(withdrawals.data[0].status).toBe(WithdrawalStatus.PENDING);
    });

    it('should get withdrawal details with guide info', async () => {
      const details = await AdminServices.getWithdrawalDetails(adminId, 'wd-int-001');

      expect(details.id).toBe('wd-int-001');
      expect(details.guide).toBeDefined();
      expect(details.guide.firstName).toBe('Test');
      expect(details.guide.lastName).toBe('Guide');
      expect(details.bankAccount).toBeDefined();
      expect(details.bankAccount.bankName).toBe('Test Bank');
    });
  });

  describe('Approval Workflow', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-approval-001',
        guideId: 'guide-test-001',
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });
    });

    it('should approve a withdrawal request', async () => {
      const approved = await AdminServices.approveWithdrawal(
        adminId,
        'wd-approval-001',
        'Approved for processing'
      );

      expect(approved.status).toBe(WithdrawalStatus.APPROVED);
    });

    it('should verify guide receives notification on approval', async () => {
      await AdminServices.approveWithdrawal(adminId, 'wd-approval-001');

      const notifications = getMockNotificationsByUser('guide-test-001');
      const approvalNotification = notifications.find(
        (n) => n.type === 'WITHDRAWAL_APPROVED'
      );
      expect(approvalNotification).toBeDefined();
      expect(approvalNotification?.title).toContain('Approved');
    });
  });

  describe('Rejection Workflow', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-reject-001',
        guideId: 'guide-test-001',
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });
    });

    it('should reject a withdrawal with reason', async () => {
      const rejected = await AdminServices.rejectWithdrawal(
        adminId,
        'wd-reject-001',
        'Invalid bank account details'
      );

      expect(rejected.status).toBe(WithdrawalStatus.REJECTED);
      expect(rejected.rejectionReason).toBe('Invalid bank account details');
    });

    it('should verify guide receives notification on rejection', async () => {
      await AdminServices.rejectWithdrawal(
        adminId,
        'wd-reject-001',
        'Account verification failed'
      );

      const notifications = getMockNotificationsByUser('guide-test-001');
      const rejectionNotification = notifications.find(
        (n) => n.type === 'WITHDRAWAL_REJECTED'
      );
      expect(rejectionNotification).toBeDefined();
      expect(rejectionNotification?.message).toContain('Account verification failed');
    });
  });

  describe('Complete Withdrawal Lifecycle', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-lifecycle-001',
        guideId: 'guide-test-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });
    });

    it('should complete the full withdrawal lifecycle', async () => {
      // 1. Get initial status - pending
      const withdrawal = getMockWithdrawalRequestById('wd-lifecycle-001');
      expect(withdrawal?.status).toBe(WithdrawalStatus.PENDING);

      // 2. Admin approves
      const approved = await AdminServices.approveWithdrawal(adminId, 'wd-lifecycle-001');
      expect(approved.status).toBe(WithdrawalStatus.APPROVED);

      // 3. Admin marks as processing
      const processing = await AdminServices.markWithdrawalProcessing(
        adminId,
        'wd-lifecycle-001',
        'TXN-123456'
      );
      expect(processing.status).toBe(WithdrawalStatus.PROCESSING);

      // 4. Admin completes
      const completed = await AdminServices.completeWithdrawal(adminId, 'wd-lifecycle-001', {
        transactionRef: 'TXN-123456',
        notes: 'Bank transfer completed',
      });
      expect(completed.status).toBe(WithdrawalStatus.COMPLETED);

      // 5. Verify guide received notifications at each step
      const notifications = getMockNotificationsByUser('guide-test-001');
      expect(notifications.find((n) => n.type === 'WITHDRAWAL_APPROVED')).toBeDefined();
      expect(notifications.find((n) => n.type === 'WITHDRAWAL_PROCESSING')).toBeDefined();
      expect(notifications.find((n) => n.type === 'WITHDRAWAL_COMPLETED')).toBeDefined();

      // 6. Verify audit logs were created
      const auditLogs = getMockAuditLogs();
      const withdrawalAuditLogs = auditLogs.filter((l) => l.targetId === 'wd-lifecycle-001');
      expect(withdrawalAuditLogs.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Auto-Approval', () => {
    it('should auto-approve withdrawal after 3 days', async () => {
      // Create withdrawal with old date (4 days ago)
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 4);

      addMockWithdrawalRequest({
        id: 'wd-auto-001',
        guideId: 'guide-test-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: oldDate,
      });

      // Process auto-approvals
      const result = await AdminServices.processWithdrawalAutoApprovals(adminId);

      expect(result.autoApproved.map((w) => w.id)).toContain('wd-auto-001');
    });

    it('should not auto-approve recent withdrawals', async () => {
      // Create withdrawal with recent date (1 day ago)
      const recentDate = new Date();
      recentDate.setDate(recentDate.getDate() - 1);

      addMockWithdrawalRequest({
        id: 'wd-recent-001',
        guideId: 'guide-test-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: recentDate,
      });

      const result = await AdminServices.processWithdrawalAutoApprovals(adminId);

      expect(result.autoApproved.map((w) => w.id)).not.toContain('wd-recent-001');
    });
  });

  describe('Withdrawal Statistics', () => {
    beforeEach(() => {
      // Add various withdrawal requests
      addMockWithdrawalRequest({
        id: 'wd-stats-pending',
        guideId: 'guide-test-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });

      addMockWithdrawalRequest({
        id: 'wd-stats-approved',
        guideId: 'guide-test-001',
        amount: 2000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.APPROVED,
        requestedAt: new Date(),
        approvedAt: new Date(),
      });

      addMockWithdrawalRequest({
        id: 'wd-stats-processing',
        guideId: 'guide-test-001',
        amount: 3000,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PROCESSING,
        requestedAt: new Date(),
        approvedAt: new Date(),
        processingStartedAt: new Date(),
      });
    });

    it('should get withdrawal statistics', async () => {
      const stats = await AdminServices.getWithdrawalStats(adminId);

      expect(stats.pending).toBeDefined();
      expect(stats.pendingAmount).toBeDefined();
      expect(stats.approved).toBeDefined();
      expect(stats.approvedAmount).toBeDefined();
      expect(stats.processing).toBeDefined();
      expect(stats.processingAmount).toBeDefined();
      expect(stats.averageProcessingTime).toBeDefined();
    });

    it('should calculate correct pending counts', async () => {
      const stats = await AdminServices.getWithdrawalStats(adminId);

      expect(stats.pending).toBe(1);
      expect(stats.pendingAmount).toBe(1000);
    });
  });

  describe('Audit Logging for All Withdrawal Actions', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-audit-001',
        guideId: 'guide-test-001',
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });
    });

    it('should create audit logs for all withdrawal actions', async () => {
      // Approve
      await AdminServices.approveWithdrawal(adminId, 'wd-audit-001');
      
      // Processing
      await AdminServices.markWithdrawalProcessing(adminId, 'wd-audit-001', 'TXN-AUDIT');
      
      // Complete
      await AdminServices.completeWithdrawal(adminId, 'wd-audit-001', {
        transactionRef: 'TXN-AUDIT',
      });

      const auditLogs = getMockAuditLogs();
      const withdrawalLogs = auditLogs.filter((l) => l.targetId === 'wd-audit-001');

      expect(withdrawalLogs.some((l) => l.action === 'approve_withdrawal')).toBe(true);
      expect(withdrawalLogs.some((l) => l.action === 'process_withdrawal')).toBe(true);
      expect(withdrawalLogs.some((l) => l.action === 'complete_withdrawal')).toBe(true);
    });

    it('should create audit log for rejection', async () => {
      await AdminServices.rejectWithdrawal(
        adminId,
        'wd-audit-001',
        'Test rejection reason'
      );

      const auditLogs = getMockAuditLogs();
      const rejectionLog = auditLogs.find(
        (l) => l.targetId === 'wd-audit-001' && l.action === 'reject_withdrawal'
      );

      expect(rejectionLog).toBeDefined();
      expect(rejectionLog?.reason).toBe('Test rejection reason');
    });
  });

  describe('Guide Notification at Each Status Change', () => {
    beforeEach(() => {
      addMockWithdrawalRequest({
        id: 'wd-notify-001',
        guideId: 'guide-test-001',
        amount: 750,
        currency: Currency.SAR,
        iban: 'SA0380000000608010167599',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });
    });

    it('should notify guide at each status change', async () => {
      // Clear any existing notifications
      resetMockNotifications();

      // Approve
      await AdminServices.approveWithdrawal(adminId, 'wd-notify-001');
      let notifications = getMockNotificationsByUser('guide-test-001');
      expect(notifications.some((n) => n.type === 'WITHDRAWAL_APPROVED')).toBe(true);

      // Processing
      await AdminServices.markWithdrawalProcessing(adminId, 'wd-notify-001');
      notifications = getMockNotificationsByUser('guide-test-001');
      expect(notifications.some((n) => n.type === 'WITHDRAWAL_PROCESSING')).toBe(true);

      // Complete
      await AdminServices.completeWithdrawal(adminId, 'wd-notify-001', {
        transactionRef: 'TXN-NOTIFY',
      });
      notifications = getMockNotificationsByUser('guide-test-001');
      expect(notifications.some((n) => n.type === 'WITHDRAWAL_COMPLETED')).toBe(true);
    });

    it('should notify guide on rejection', async () => {
      resetMockNotifications();

      await AdminServices.rejectWithdrawal(
        adminId,
        'wd-notify-001',
        'Bank account verification failed'
      );

      const notifications = getMockNotificationsByUser('guide-test-001');
      const rejectionNotification = notifications.find(
        (n) => n.type === 'WITHDRAWAL_REJECTED'
      );

      expect(rejectionNotification).toBeDefined();
      expect(rejectionNotification?.message).toContain('Bank account verification failed');
    });
  });
});
