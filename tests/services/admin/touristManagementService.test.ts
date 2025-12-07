/**
 * Tourist Management Service Tests
 */

import * as TouristManagementService from '../../../src/services/admin/touristManagementService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockTourists, addMockTourist, getMockTouristById } from '../../../src/repositories/mockData/tourists';
import { resetMockNotifications, getMockNotifications } from '../../../src/repositories/mockData/stores';
import { UserRole, NotificationType } from '../../../src/types/enums';

describe('Tourist Management Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockTourists();
    resetMockNotifications();

    // Login admin to get valid admin ID
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('getTourists', () => {
    it('should return list of tourists', async () => {
      const result = await TouristManagementService.getTourists(adminId);

      expect(result.data).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter tourists by email verified status', async () => {
      const result = await TouristManagementService.getTourists(adminId, {
        isEmailVerified: true,
      });

      expect(result.data.every((t) => t.isEmailVerified)).toBe(true);
    });

    it('should search tourists by name or email', async () => {
      const result = await TouristManagementService.getTourists(adminId, {
        search: 'john',
      });

      expect(result.data.length).toBeGreaterThan(0);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        TouristManagementService.getTourists('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getTouristDetails', () => {
    it('should return detailed tourist information', async () => {
      const details = await TouristManagementService.getTouristDetails(adminId, 'tourist-001');

      expect(details.id).toBe('tourist-001');
      expect(details.firstName).toBeDefined();
      expect(details.lastName).toBeDefined();
      expect(details.email).toBeDefined();
      expect(details.preferredLanguage).toBeDefined();
    });

    it('should throw error for non-existent tourist', async () => {
      await expect(
        TouristManagementService.getTouristDetails(adminId, 'non-existent-tourist')
      ).rejects.toThrow('Tourist not found');
    });
  });

  describe('suspendTourist', () => {
    it('should suspend a tourist account', async () => {
      const suspendedTourist = await TouristManagementService.suspendTourist(
        adminId,
        'tourist-001',
        'Violation of terms of service'
      );

      expect(suspendedTourist.accountStatus).toBe('suspended');
      expect(suspendedTourist.suspendedBy).toBe(adminId);
      expect(suspendedTourist.suspensionReason).toBe('Violation of terms of service');
    });

    it('should create audit log when suspending', async () => {
      await TouristManagementService.suspendTourist(
        adminId,
        'tourist-001',
        'Test suspension'
      );

      const auditLogs = getMockAuditLogs();
      const suspendLog = auditLogs.find(
        (l) => l.action === 'suspend_tourist' && l.targetId === 'tourist-001'
      );
      expect(suspendLog).toBeDefined();
    });

    it('should send notification to tourist when suspending', async () => {
      await TouristManagementService.suspendTourist(
        adminId,
        'tourist-001',
        'Test suspension'
      );

      const notifications = getMockNotifications();
      const suspendNotification = notifications.find(
        (n) => n.userId === 'tourist-001' && n.type === NotificationType.ACCOUNT_SUSPENDED
      );
      expect(suspendNotification).toBeDefined();
    });

    it('should throw error when suspending without reason', async () => {
      await expect(
        TouristManagementService.suspendTourist(adminId, 'tourist-001', '')
      ).rejects.toThrow('Suspension reason is required');
    });

    it('should throw error when suspending already suspended tourist', async () => {
      await TouristManagementService.suspendTourist(
        adminId,
        'tourist-001',
        'First suspension'
      );

      await expect(
        TouristManagementService.suspendTourist(adminId, 'tourist-001', 'Second suspension')
      ).rejects.toThrow('Tourist is already suspended');
    });
  });

  describe('reactivateTourist', () => {
    it('should reactivate a suspended tourist', async () => {
      // First suspend the tourist
      await TouristManagementService.suspendTourist(
        adminId,
        'tourist-001',
        'Test suspension'
      );

      // Then reactivate
      const reactivatedTourist = await TouristManagementService.reactivateTourist(
        adminId,
        'tourist-001',
        'Issue resolved'
      );

      expect(reactivatedTourist.accountStatus).toBe('active');
      expect(reactivatedTourist.suspendedAt).toBeUndefined();
    });

    it('should throw error when reactivating non-suspended tourist', async () => {
      await expect(
        TouristManagementService.reactivateTourist(adminId, 'tourist-001')
      ).rejects.toThrow('Tourist is not suspended');
    });
  });

  describe('deleteTouristAccount', () => {
    it('should delete a tourist account', async () => {
      await TouristManagementService.deleteTouristAccount(
        adminId,
        'tourist-001',
        'Account deletion requested'
      );

      const tourist = getMockTouristById('tourist-001');
      expect(tourist?.accountStatus).toBe('deleted');
      expect(tourist?.deletedBy).toBe(adminId);
    });

    it('should throw error when deleting without reason', async () => {
      await expect(
        TouristManagementService.deleteTouristAccount(adminId, 'tourist-001', '')
      ).rejects.toThrow('Deletion reason is required');
    });
  });

  describe('getTouristBookingHistory', () => {
    it('should return booking history for a tourist', async () => {
      const bookings = await TouristManagementService.getTouristBookingHistory(
        adminId,
        'tourist-001'
      );

      expect(Array.isArray(bookings)).toBe(true);
    });

    it('should throw error for non-existent tourist', async () => {
      await expect(
        TouristManagementService.getTouristBookingHistory(adminId, 'non-existent')
      ).rejects.toThrow('Tourist not found');
    });
  });

  describe('getTouristStats', () => {
    it('should return tourist statistics', async () => {
      const stats = await TouristManagementService.getTouristStats(adminId);

      expect(stats.total).toBeDefined();
      expect(stats.active).toBeDefined();
      expect(stats.suspended).toBeDefined();
      expect(stats.deleted).toBeDefined();
      expect(stats.registeredToday).toBeDefined();
      expect(stats.emailVerified).toBeDefined();
    });
  });
});
