/**
 * Guide Management Service Tests
 */

import * as GuideManagementService from '../../../src/services/admin/guideManagementService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockGuides, getMockGuideById } from '../../../src/repositories/mockData/guides';
import { resetMockNotifications, getMockNotifications } from '../../../src/repositories/mockData/stores';
import { NotificationType } from '../../../src/types/enums';
import { VerificationStatus } from '../../../src/models/Guide';

describe('Guide Management Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockGuides();
    resetMockNotifications();

    // Login admin to get valid admin ID
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('getGuides', () => {
    it('should return list of guides', async () => {
      const result = await GuideManagementService.getGuides(adminId);

      expect(result.data).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter guides by verification status', async () => {
      const result = await GuideManagementService.getGuides(adminId, {
        verificationStatus: VerificationStatus.VERIFIED,
      });

      expect(result.data.every((g) => g.verificationStatus === VerificationStatus.VERIFIED)).toBe(true);
    });

    it('should filter guides by minimum rating', async () => {
      const result = await GuideManagementService.getGuides(adminId, {
        minRating: 4.5,
      });

      expect(result.data.every((g) => g.rating >= 4.5)).toBe(true);
    });

    it('should search guides by name or email', async () => {
      const result = await GuideManagementService.getGuides(adminId, {
        search: 'ahmed',
      });

      expect(result.data.length).toBeGreaterThan(0);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        GuideManagementService.getGuides('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getGuideDetails', () => {
    it('should return detailed guide information', async () => {
      const details = await GuideManagementService.getGuideDetails(adminId, 'guide-001');

      expect(details.id).toBe('guide-001');
      expect(details.firstName).toBeDefined();
      expect(details.lastName).toBeDefined();
      expect(details.bio).toBeDefined();
      expect(details.languages).toBeDefined();
      expect(details.specialties).toBeDefined();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        GuideManagementService.getGuideDetails(adminId, 'non-existent-guide')
      ).rejects.toThrow('Guide not found');
    });
  });

  describe('suspendGuide', () => {
    it('should suspend a guide account', async () => {
      const suspendedGuide = await GuideManagementService.suspendGuide(
        adminId,
        'guide-001',
        'Violation of platform policies'
      );

      expect(suspendedGuide.accountStatus).toBe('suspended');
      expect(suspendedGuide.suspendedBy).toBe(adminId);
      expect(suspendedGuide.suspensionReason).toBe('Violation of platform policies');
    });

    it('should create audit log when suspending', async () => {
      await GuideManagementService.suspendGuide(
        adminId,
        'guide-001',
        'Test suspension'
      );

      const auditLogs = getMockAuditLogs();
      const suspendLog = auditLogs.find(
        (l) => l.action === 'suspend_guide' && l.targetId === 'guide-001'
      );
      expect(suspendLog).toBeDefined();
    });

    it('should send notification to guide when suspending', async () => {
      await GuideManagementService.suspendGuide(
        adminId,
        'guide-001',
        'Test suspension'
      );

      const notifications = getMockNotifications();
      const suspendNotification = notifications.find(
        (n) => n.userId === 'guide-001' && n.type === NotificationType.ACCOUNT_SUSPENDED
      );
      expect(suspendNotification).toBeDefined();
    });

    it('should throw error when suspending without reason', async () => {
      await expect(
        GuideManagementService.suspendGuide(adminId, 'guide-001', '')
      ).rejects.toThrow('Suspension reason is required');
    });

    it('should throw error when suspending already suspended guide', async () => {
      await GuideManagementService.suspendGuide(
        adminId,
        'guide-001',
        'First suspension'
      );

      await expect(
        GuideManagementService.suspendGuide(adminId, 'guide-001', 'Second suspension')
      ).rejects.toThrow('Guide is already suspended');
    });
  });

  describe('reactivateGuide', () => {
    it('should reactivate a suspended guide', async () => {
      // First suspend the guide
      await GuideManagementService.suspendGuide(
        adminId,
        'guide-001',
        'Test suspension'
      );

      // Then reactivate
      const reactivatedGuide = await GuideManagementService.reactivateGuide(
        adminId,
        'guide-001',
        'Issue resolved'
      );

      expect(reactivatedGuide.accountStatus).toBe('active');
      expect(reactivatedGuide.suspendedAt).toBeUndefined();
    });

    it('should throw error when reactivating non-suspended guide', async () => {
      await expect(
        GuideManagementService.reactivateGuide(adminId, 'guide-001')
      ).rejects.toThrow('Guide is not suspended');
    });
  });

  describe('deleteGuideAccount', () => {
    it('should delete a guide account', async () => {
      await GuideManagementService.deleteGuideAccount(
        adminId,
        'guide-001',
        'Account deletion requested'
      );

      const guide = getMockGuideById('guide-001');
      expect(guide?.accountStatus).toBe('deleted');
      expect(guide?.deletedBy).toBe(adminId);
    });

    it('should throw error when deleting without reason', async () => {
      await expect(
        GuideManagementService.deleteGuideAccount(adminId, 'guide-001', '')
      ).rejects.toThrow('Deletion reason is required');
    });
  });

  describe('getGuidePerformance', () => {
    it('should return guide performance metrics', async () => {
      const performance = await GuideManagementService.getGuidePerformance(
        adminId,
        'guide-001'
      );

      expect(performance.guideId).toBe('guide-001');
      expect(performance.totalTours).toBeDefined();
      expect(performance.totalBookings).toBeDefined();
      expect(performance.averageRating).toBeDefined();
      expect(performance.totalEarnings).toBeDefined();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        GuideManagementService.getGuidePerformance(adminId, 'non-existent')
      ).rejects.toThrow('Guide not found');
    });
  });

  describe('getGuideStats', () => {
    it('should return guide statistics', async () => {
      const stats = await GuideManagementService.getGuideStats(adminId);

      expect(stats.total).toBeDefined();
      expect(stats.active).toBeDefined();
      expect(stats.suspended).toBeDefined();
      expect(stats.deleted).toBeDefined();
      expect(stats.verified).toBeDefined();
      expect(stats.pendingVerification).toBeDefined();
      expect(stats.averageRating).toBeDefined();
    });
  });
});
