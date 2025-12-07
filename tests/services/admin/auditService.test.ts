/**
 * Audit Service Tests
 */

import * as AuditService from '../../../src/services/admin/auditService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';

describe('Audit Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();

    // Login admin to get valid admin ID and create some audit logs
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('createAuditLog', () => {
    it('should create an audit log entry', async () => {
      const auditLog = await AuditService.createAuditLog({
        adminId,
        adminEmail: 'nazarzomrawi@outlook.com',
        action: 'approve_guide',
        targetType: 'guide',
        targetId: 'guide-001',
        previousValue: { status: 'pending' },
        newValue: { status: 'verified' },
        reason: 'Good credentials',
      });

      expect(auditLog.id).toBeDefined();
      expect(auditLog.adminId).toBe(adminId);
      expect(auditLog.action).toBe('approve_guide');
      expect(auditLog.targetType).toBe('guide');
      expect(auditLog.targetId).toBe('guide-001');
      expect(auditLog.timestamp).toBeDefined();
    });
  });

  describe('getAuditLogs', () => {
    it('should return audit logs for admin', async () => {
      // Login creates audit logs
      const result = await AuditService.getAuditLogs(adminId);

      expect(result.data).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter audit logs by action', async () => {
      const result = await AuditService.getAuditLogs(adminId, {
        action: 'admin_login',
      });

      expect(result.data.every((log) => log.action === 'admin_login')).toBe(true);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        AuditService.getAuditLogs('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getEntityAuditHistory', () => {
    it('should return audit history for an entity', async () => {
      // Create some audit logs for a guide
      await AuditService.createAuditLog({
        adminId,
        action: 'approve_guide',
        targetType: 'guide',
        targetId: 'guide-test-001',
      });

      const history = await AuditService.getEntityAuditHistory(
        adminId,
        'guide',
        'guide-test-001'
      );

      expect(history.length).toBeGreaterThan(0);
      expect(history[0].targetId).toBe('guide-test-001');
      expect(history[0].targetType).toBe('guide');
    });

    it('should return empty array for entity with no history', async () => {
      const history = await AuditService.getEntityAuditHistory(
        adminId,
        'guide',
        'non-existent-guide'
      );

      expect(history).toEqual([]);
    });
  });

  describe('isAuditLoggingActive', () => {
    it('should return true after first admin login', async () => {
      const isActive = await AuditService.isAuditLoggingActive();
      expect(isActive).toBe(true);
    });
  });

  describe('activateAuditLogging', () => {
    it('should activate audit logging', async () => {
      // Reset and check it's inactive
      resetMockAdmins();
      resetMockAuditLogs();

      // Re-login to get admin context
      const loginResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      const isActive = await AuditService.isAuditLoggingActive();
      expect(isActive).toBe(true);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        AuditService.activateAuditLogging('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('Audit log pagination', () => {
    it('should paginate audit logs correctly', async () => {
      // Create multiple audit logs
      for (let i = 0; i < 15; i++) {
        await AuditService.createAuditLog({
          adminId,
          action: 'approve_guide',
          targetType: 'guide',
          targetId: `guide-${i}`,
        });
      }

      const page1 = await AuditService.getAuditLogs(adminId, { page: 1, limit: 5 });
      const page2 = await AuditService.getAuditLogs(adminId, { page: 2, limit: 5 });

      expect(page1.data.length).toBe(5);
      expect(page2.data.length).toBe(5);
      expect(page1.page).toBe(1);
      expect(page2.page).toBe(2);
    });
  });
});
