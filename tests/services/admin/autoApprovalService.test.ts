/**
 * Auto-Approval Service Tests
 */

import * as AutoApprovalService from '../../../src/services/admin/autoApprovalService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockGuides, addMockGuide, getMockGuideById } from '../../../src/repositories/mockData/guides';
import { resetMockNotifications } from '../../../src/repositories/mockData/stores';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole } from '../../../src/types/enums';
import { ADMIN_CONFIG } from '../../../src/config/constants';

describe('Auto-Approval Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockGuides();
    resetMockNotifications();

    // Login admin
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('calculateAutoApprovalDate', () => {
    it('should calculate auto-approval date correctly', () => {
      const registrationDate = new Date('2024-01-01');
      const autoApprovalDate = AutoApprovalService.calculateAutoApprovalDate(registrationDate);

      const expectedDate = new Date('2024-01-01');
      expectedDate.setDate(expectedDate.getDate() + ADMIN_CONFIG.AUTO_APPROVAL_DAYS);

      expect(autoApprovalDate.getDate()).toBe(expectedDate.getDate());
      expect(autoApprovalDate.getMonth()).toBe(expectedDate.getMonth());
      expect(autoApprovalDate.getFullYear()).toBe(expectedDate.getFullYear());
    });
  });

  describe('isEligibleForAutoApproval', () => {
    it('should return true for guide past auto-approval date', async () => {
      // Create a guide with old registration date
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - ADMIN_CONFIG.AUTO_APPROVAL_DAYS - 1);

      addMockGuide({
        id: 'guide-old-001',
        email: 'old@example.com',
        phone: '+966501234567',
        password: 'hashed_password',
        role: UserRole.GUIDE,
        firstName: 'Old',
        lastName: 'Guide',
        bio: 'An old guide',
        languages: ['English'],
        specialties: ['City Tours'],
        hourlyRate: 150,
        rating: 0,
        isVerified: false,
        verificationStatus: VerificationStatus.PENDING_VERIFICATION,
        availableHours: {
          monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
        },
        completedTours: 0,
        reviewCount: 0,
        isEmailVerified: true,
        createdAt: oldDate,
        updatedAt: oldDate,
      });

      const isEligible = await AutoApprovalService.isEligibleForAutoApproval('guide-old-001');
      expect(isEligible).toBe(true);
    });

    it('should return false for recently registered guide', async () => {
      addMockGuide({
        id: 'guide-new-001',
        email: 'new@example.com',
        phone: '+966501234567',
        password: 'hashed_password',
        role: UserRole.GUIDE,
        firstName: 'New',
        lastName: 'Guide',
        bio: 'A new guide',
        languages: ['English'],
        specialties: ['City Tours'],
        hourlyRate: 150,
        rating: 0,
        isVerified: false,
        verificationStatus: VerificationStatus.PENDING_VERIFICATION,
        availableHours: {
          monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
        },
        completedTours: 0,
        reviewCount: 0,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const isEligible = await AutoApprovalService.isEligibleForAutoApproval('guide-new-001');
      expect(isEligible).toBe(false);
    });

    it('should return false for already verified guide', async () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - ADMIN_CONFIG.AUTO_APPROVAL_DAYS - 1);

      addMockGuide({
        id: 'guide-verified-001',
        email: 'verified@example.com',
        phone: '+966501234567',
        password: 'hashed_password',
        role: UserRole.GUIDE,
        firstName: 'Verified',
        lastName: 'Guide',
        bio: 'A verified guide',
        languages: ['English'],
        specialties: ['City Tours'],
        hourlyRate: 150,
        rating: 5,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        availableHours: {
          monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
        },
        completedTours: 10,
        reviewCount: 5,
        isEmailVerified: true,
        createdAt: oldDate,
        updatedAt: oldDate,
      });

      const isEligible = await AutoApprovalService.isEligibleForAutoApproval('guide-verified-001');
      expect(isEligible).toBe(false);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        AutoApprovalService.isEligibleForAutoApproval('non-existent-guide')
      ).rejects.toThrow('Guide not found');
    });
  });

  describe('getGuidesNearingAutoApproval', () => {
    it('should return guides nearing auto-approval', async () => {
      // Create a guide that's close to auto-approval
      const almostDate = new Date();
      almostDate.setDate(almostDate.getDate() - ADMIN_CONFIG.AUTO_APPROVAL_DAYS + 2);

      addMockGuide({
        id: 'guide-almost-001',
        email: 'almost@example.com',
        phone: '+966501234567',
        password: 'hashed_password',
        role: UserRole.GUIDE,
        firstName: 'Almost',
        lastName: 'Guide',
        bio: 'A guide almost at auto-approval',
        languages: ['English'],
        specialties: ['City Tours'],
        hourlyRate: 150,
        rating: 0,
        isVerified: false,
        verificationStatus: VerificationStatus.PENDING_VERIFICATION,
        availableHours: {
          monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
        },
        completedTours: 0,
        reviewCount: 0,
        isEmailVerified: true,
        createdAt: almostDate,
        updatedAt: almostDate,
      });

      const guides = await AutoApprovalService.getGuidesNearingAutoApproval(3);
      const foundGuide = guides.find((g) => g.id === 'guide-almost-001');
      expect(foundGuide).toBeDefined();
    });
  });

  describe('processAutoApprovals', () => {
    it('should auto-approve eligible guides', async () => {
      // Create an eligible guide
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - ADMIN_CONFIG.AUTO_APPROVAL_DAYS - 1);

      addMockGuide({
        id: 'guide-auto-001',
        email: 'auto@example.com',
        phone: '+966501234567',
        password: 'hashed_password',
        role: UserRole.GUIDE,
        firstName: 'Auto',
        lastName: 'Approve',
        bio: 'A guide for auto-approval',
        languages: ['English'],
        specialties: ['City Tours'],
        hourlyRate: 150,
        rating: 0,
        isVerified: false,
        verificationStatus: VerificationStatus.PENDING_VERIFICATION,
        availableHours: {
          monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
        },
        completedTours: 0,
        reviewCount: 0,
        isEmailVerified: true,
        createdAt: oldDate,
        updatedAt: oldDate,
      });

      const result = await AutoApprovalService.processAutoApprovals();

      expect(result.processed).toBeGreaterThanOrEqual(1);
      expect(result.autoApproved.length).toBeGreaterThanOrEqual(1);
      expect(result.processedAt).toBeDefined();

      // Verify the guide was approved
      const guide = getMockGuideById('guide-auto-001');
      expect(guide?.verificationStatus).toBe(VerificationStatus.VERIFIED);
      expect(guide?.isVerified).toBe(true);
    });

    it('should return empty result when no guides are eligible', async () => {
      // All existing guides are already verified
      const result = await AutoApprovalService.processAutoApprovals();

      // All guides in the default data are verified, so none should be auto-approved
      expect(result.errors.length).toBe(0);
    });
  });

  describe('triggerAutoApprovalCheck', () => {
    it('should process auto-approvals when triggered by admin', async () => {
      const result = await AutoApprovalService.triggerAutoApprovalCheck(adminId);

      expect(result.processedAt).toBeDefined();
      expect(result.processed).toBeDefined();
      expect(result.autoApproved).toBeDefined();
      expect(result.errors).toBeDefined();
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        AutoApprovalService.triggerAutoApprovalCheck('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });
});
