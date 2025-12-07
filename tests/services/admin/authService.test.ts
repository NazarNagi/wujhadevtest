/**
 * Admin Authentication Service Tests
 */

import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';

describe('Admin Authentication Service', () => {
  beforeEach(() => {
    resetMockAdmins();
    resetMockAuditLogs();
  });

  describe('loginAdmin', () => {
    it('should login successfully with correct credentials', async () => {
      const result = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      expect(result.success).toBe(true);
      expect(result.admin).toBeDefined();
      expect(result.admin!.email).toBe('nazarzomrawi@outlook.com');
      expect(result.admin!.firstName).toBe('Platform');
      expect(result.admin!.lastName).toBe('Admin');
      expect(result.admin!.role).toBe('super_admin');
      expect(result.token).toBeDefined();
      expect(result.token.length).toBeGreaterThan(0);
      expect(result.isFirstLogin).toBe(true);
    });

    it('should return isFirstLogin as false on subsequent logins', async () => {
      // First login
      const firstResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );
      expect(firstResult.isFirstLogin).toBe(true);

      // Second login
      const secondResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );
      expect(secondResult.isFirstLogin).toBe(false);
    });

    it('should fail with incorrect password', async () => {
      const result = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'wrongpassword'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid email or password');
      expect(result.admin).toBeUndefined();
    });

    it('should fail with non-existent email', async () => {
      const result = await AdminAuthService.loginAdmin(
        'nonexistent@example.com',
        'AlbahaDownTown0556242696*'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid email or password');
    });
  });

  describe('logoutAdmin', () => {
    it('should logout successfully for existing admin', async () => {
      const loginResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      await expect(
        AdminAuthService.logoutAdmin(loginResult.admin!.id)
      ).resolves.not.toThrow();
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        AdminAuthService.logoutAdmin('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getAdminSession', () => {
    it('should return active session for logged in admin', async () => {
      const loginResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      const session = await AdminAuthService.getAdminSession(loginResult.admin!.id);

      expect(session.adminId).toBe(loginResult.admin!.id);
      expect(session.token).toBe(loginResult.token);
      expect(session.isActive).toBe(true);
    });

    it('should throw error when no active session exists', async () => {
      await expect(
        AdminAuthService.getAdminSession('admin-001')
      ).rejects.toThrow('No active session found');
    });
  });

  describe('changeAdminPassword', () => {
    it('should change password with correct old password', async () => {
      const loginResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      await AdminAuthService.changeAdminPassword(
        loginResult.admin!.id,
        'AlbahaDownTown0556242696*',
        'NewSecurePassword123!'
      );

      // Verify new password works
      const newLoginResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'NewSecurePassword123!'
      );
      expect(newLoginResult.success).toBe(true);
    });

    it('should fail with incorrect old password', async () => {
      const loginResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      await expect(
        AdminAuthService.changeAdminPassword(
          loginResult.admin!.id,
          'wrongpassword',
          'NewSecurePassword123!'
        )
      ).rejects.toThrow('Current password is incorrect');
    });

    it('should fail with too short new password', async () => {
      const loginResult = await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      await expect(
        AdminAuthService.changeAdminPassword(
          loginResult.admin!.id,
          'AlbahaDownTown0556242696*',
          'short'
        )
      ).rejects.toThrow('Password must be at least 12 characters');
    });
  });

  describe('isFirstLogin', () => {
    it('should return true for admin who has not logged in', async () => {
      const result = await AdminAuthService.isFirstLogin('admin-001');
      expect(result).toBe(true);
    });

    it('should return false after admin has logged in', async () => {
      await AdminAuthService.loginAdmin(
        'nazarzomrawi@outlook.com',
        'AlbahaDownTown0556242696*'
      );

      const result = await AdminAuthService.isFirstLogin('admin-001');
      expect(result).toBe(false);
    });
  });
});
