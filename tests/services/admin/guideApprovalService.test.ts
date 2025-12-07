/**
 * Guide Approval Service Tests
 */

import * as GuideApprovalService from '../../../src/services/admin/guideApprovalService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockGuides, addMockGuide, getMockGuideById } from '../../../src/repositories/mockData/guides';
import { resetMockNotifications } from '../../../src/repositories/mockData/stores';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole } from '../../../src/types/enums';

describe('Guide Approval Service', () => {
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

    // Add a guide with pending status for testing
    addMockGuide({
      id: 'guide-pending-001',
      email: 'pending@example.com',
      phone: '+966501234567',
      password: 'hashed_password',
      role: UserRole.GUIDE,
      firstName: 'Pending',
      lastName: 'Guide',
      bio: 'A guide waiting for approval',
      languages: ['English', 'Arabic'],
      specialties: ['City Tours'],
      hourlyRate: 150,
      rating: 0,
      isVerified: false,
      verificationStatus: VerificationStatus.PENDING_VERIFICATION,
      verificationDocuments: ['doc1.pdf', 'doc2.pdf'],
      availableHours: {
        monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      },
      completedTours: 0,
      reviewCount: 0,
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });

  describe('getGuideApplications', () => {
    it('should return pending guide applications', async () => {
      const applications = await GuideApprovalService.getGuideApplications(adminId);

      expect(applications.length).toBeGreaterThan(0);
      const pendingApp = applications.find((app) => app.guideId === 'guide-pending-001');
      expect(pendingApp).toBeDefined();
      expect(pendingApp!.firstName).toBe('Pending');
      expect(pendingApp!.lastName).toBe('Guide');
    });

    it('should filter applications by status', async () => {
      const applications = await GuideApprovalService.getGuideApplications(adminId, {
        status: VerificationStatus.PENDING_VERIFICATION,
      });

      expect(applications.every((app) => app.status === VerificationStatus.PENDING_VERIFICATION)).toBe(true);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        GuideApprovalService.getGuideApplications('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getGuideApplicationDetails', () => {
    it('should return detailed guide application', async () => {
      const details = await GuideApprovalService.getGuideApplicationDetails(
        adminId,
        'guide-pending-001'
      );

      expect(details.guideId).toBe('guide-pending-001');
      expect(details.firstName).toBe('Pending');
      expect(details.lastName).toBe('Guide');
      expect(details.hourlyRate).toBe(150);
      expect(details.isEmailVerified).toBe(true);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        GuideApprovalService.getGuideApplicationDetails(adminId, 'non-existent-guide')
      ).rejects.toThrow('Guide not found');
    });
  });

  describe('approveGuide', () => {
    it('should approve a pending guide', async () => {
      const approvedGuide = await GuideApprovalService.approveGuide(
        adminId,
        'guide-pending-001',
        'Excellent credentials'
      );

      expect(approvedGuide.verificationStatus).toBe(VerificationStatus.VERIFIED);
      expect(approvedGuide.isVerified).toBe(true);
      expect(approvedGuide.verificationProcessedBy).toBe(adminId);
      expect(approvedGuide.verificationProcessedAt).toBeDefined();
    });

    it('should throw error when approving already verified guide', async () => {
      // First approval
      await GuideApprovalService.approveGuide(adminId, 'guide-pending-001');

      // Second approval should fail
      await expect(
        GuideApprovalService.approveGuide(adminId, 'guide-pending-001')
      ).rejects.toThrow('Cannot approve guide with status');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        GuideApprovalService.approveGuide(adminId, 'non-existent-guide')
      ).rejects.toThrow('Guide not found');
    });
  });

  describe('rejectGuide', () => {
    it('should reject a pending guide with reason', async () => {
      const rejectedGuide = await GuideApprovalService.rejectGuide(
        adminId,
        'guide-pending-001',
        'Insufficient documentation'
      );

      expect(rejectedGuide.verificationStatus).toBe(VerificationStatus.REJECTED);
      expect(rejectedGuide.isVerified).toBe(false);
      expect(rejectedGuide.rejectionReason).toBe('Insufficient documentation');
      expect(rejectedGuide.verificationProcessedBy).toBe(adminId);
    });

    it('should throw error when rejecting without reason', async () => {
      await expect(
        GuideApprovalService.rejectGuide(adminId, 'guide-pending-001', '')
      ).rejects.toThrow('Rejection reason is required');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        GuideApprovalService.rejectGuide(adminId, 'non-existent-guide', 'Reason')
      ).rejects.toThrow('Guide not found');
    });
  });

  describe('requestAdditionalDocuments', () => {
    it('should request additional documents from guide', async () => {
      const updatedGuide = await GuideApprovalService.requestAdditionalDocuments(
        adminId,
        'guide-pending-001',
        {
          documentTypes: ['ID Card', 'Tour Guide License'],
          message: 'Please provide these additional documents',
        }
      );

      expect(updatedGuide.verificationStatus).toBe(VerificationStatus.DOCUMENTS_REQUESTED);
      expect(updatedGuide.documentRequest).toBeDefined();
      expect(updatedGuide.documentRequest!.types).toContain('ID Card');
      expect(updatedGuide.documentRequest!.types).toContain('Tour Guide License');
      expect(updatedGuide.documentRequest!.requestedBy).toBe(adminId);
    });

    it('should throw error without document types', async () => {
      await expect(
        GuideApprovalService.requestAdditionalDocuments(adminId, 'guide-pending-001', {
          documentTypes: [],
          message: 'Please provide documents',
        })
      ).rejects.toThrow('Document types are required');
    });

    it('should throw error without message', async () => {
      await expect(
        GuideApprovalService.requestAdditionalDocuments(adminId, 'guide-pending-001', {
          documentTypes: ['ID Card'],
          message: '',
        })
      ).rejects.toThrow('Message is required');
    });
  });

  describe('getApprovalStats', () => {
    it('should return approval statistics', async () => {
      const stats = await GuideApprovalService.getApprovalStats(adminId);

      expect(stats.pending).toBeDefined();
      expect(stats.documentsRequested).toBeDefined();
      expect(stats.approvedToday).toBeDefined();
      expect(stats.approvedThisWeek).toBeDefined();
      expect(stats.approvedThisMonth).toBeDefined();
      expect(stats.rejectedThisMonth).toBeDefined();
      expect(stats.averageApprovalTime).toBeDefined();
    });

    it('should count pending applications correctly', async () => {
      const stats = await GuideApprovalService.getApprovalStats(adminId);
      expect(stats.pending).toBeGreaterThanOrEqual(1); // At least our test guide
    });
  });
});
