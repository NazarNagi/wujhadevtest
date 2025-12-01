/**
 * Admin Guide Approval Integration Test
 * Tests the complete guide approval lifecycle
 */

import * as AdminServices from '../../src/services/admin';
import * as GuideServices from '../../src/services/guide';
import { resetMockAdmins, isAuditLoggingActive as isAuditLoggingActiveStore } from '../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../src/repositories/mockData/auditLogs';
import { resetMockGuides, updateMockGuide, getMockGuideById } from '../../src/repositories/mockData/guides';
import { resetMockNotifications, getMockNotifications } from '../../src/repositories/mockData/stores';
import { resetMockGuideEarnings, resetMockAvailabilitySchedules } from '../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../src/models/Guide';
import { ADMIN_CONFIG } from '../../src/config/constants';
import { UserRole, NotificationType } from '../../src/types/enums';

describe('Admin Guide Approval Flow', () => {
  beforeEach(() => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockGuides();
    resetMockNotifications();
    resetMockGuideEarnings();
    resetMockAvailabilitySchedules();
  });

  it('should complete full guide approval lifecycle', async () => {
    // 1. Guide registers
    const guide = await GuideServices.registerGuide({
      email: 'newguide@example.com',
      phone: '+966501234567',
      password: 'SecurePassword123!',
      firstName: 'New',
      lastName: 'Guide',
      bio: 'An experienced tour guide',
      languages: ['English', 'Arabic'],
      specialties: ['City Tours', 'Historical Tours'],
      hourlyRate: 200,
    });

    expect(guide.verificationStatus).toBe(VerificationStatus.PENDING);

    // 2. Admin logs in (first time activates audit logging)
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    expect(loginResult.success).toBe(true);
    expect(loginResult.isFirstLogin).toBe(true);

    // 3. Verify audit logging is active
    const isActive = await AdminServices.isAuditLoggingActive();
    expect(isActive).toBe(true);

    // 4. Admin views pending applications
    // Update the guide to pending_verification status for testing
    updateMockGuide(guide.id, {
      verificationStatus: VerificationStatus.PENDING_VERIFICATION,
    });

    const applications = await AdminServices.getGuideApplications(loginResult.admin!.id);
    expect(applications.length).toBeGreaterThan(0);
    const guideApp = applications.find((app) => app.guideId === guide.id);
    expect(guideApp).toBeDefined();

    // 5. Admin approves guide
    const approvedGuide = await AdminServices.approveGuide(
      loginResult.admin!.id,
      guide.id,
      'Good credentials'
    );
    expect(approvedGuide.verificationStatus).toBe(VerificationStatus.VERIFIED);
    expect(approvedGuide.isVerified).toBe(true);

    // 6. Verify audit log created
    const auditLogs = await AdminServices.getAuditLogs(loginResult.admin!.id);
    expect(auditLogs.data.find((l) => l.action === 'approve_guide')).toBeDefined();

    // 7. Verify notification sent to guide
    const notifications = getMockNotifications();
    const approvalNotification = notifications.find(
      (n) => n.userId === guide.id && n.type === NotificationType.GUIDE_APPROVED
    );
    expect(approvalNotification).toBeDefined();
  });

  it('should handle guide rejection with reason', async () => {
    // Register a guide
    const guide = await GuideServices.registerGuide({
      email: 'rejectedguide@example.com',
      phone: '+966501234568',
      password: 'SecurePassword123!',
      firstName: 'Rejected',
      lastName: 'Guide',
    });

    // Update to pending_verification
    updateMockGuide(guide.id, {
      verificationStatus: VerificationStatus.PENDING_VERIFICATION,
    });

    // Admin login
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );

    // Reject guide
    const rejectedGuide = await AdminServices.rejectGuide(
      loginResult.admin!.id,
      guide.id,
      'Insufficient documentation provided'
    );

    expect(rejectedGuide.verificationStatus).toBe(VerificationStatus.REJECTED);
    expect(rejectedGuide.rejectionReason).toBe('Insufficient documentation provided');

    // Verify notification
    const notifications = getMockNotifications();
    const rejectionNotification = notifications.find(
      (n) => n.userId === guide.id && n.type === NotificationType.GUIDE_REJECTED
    );
    expect(rejectionNotification).toBeDefined();
  });

  it('should handle document request flow', async () => {
    // Register a guide
    const guide = await GuideServices.registerGuide({
      email: 'docguide@example.com',
      phone: '+966501234569',
      password: 'SecurePassword123!',
      firstName: 'Document',
      lastName: 'Guide',
    });

    // Update to pending_verification
    updateMockGuide(guide.id, {
      verificationStatus: VerificationStatus.PENDING_VERIFICATION,
    });

    // Admin login
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );

    // Request additional documents
    const updatedGuide = await AdminServices.requestAdditionalDocuments(
      loginResult.admin!.id,
      guide.id,
      {
        documentTypes: ['ID Card', 'Tour Guide License'],
        message: 'Please upload these additional documents',
      }
    );

    expect(updatedGuide.verificationStatus).toBe(VerificationStatus.DOCUMENTS_REQUESTED);
    expect(updatedGuide.documentRequest).toBeDefined();
    expect(updatedGuide.documentRequest!.types).toContain('ID Card');

    // Verify notification
    const notifications = getMockNotifications();
    const docNotification = notifications.find(
      (n) => n.userId === guide.id && n.type === NotificationType.GUIDE_DOCUMENTS_REQUESTED
    );
    expect(docNotification).toBeDefined();
  });

  it('should auto-approve guide after configured days', async () => {
    // Register a guide with old date
    const guide = await GuideServices.registerGuide({
      email: 'autoapprove@example.com',
      phone: '+966501234570',
      password: 'SecurePassword123!',
      firstName: 'Auto',
      lastName: 'Approve',
    });

    // Set registration date to past auto-approval period
    const oldDate = new Date();
    oldDate.setDate(oldDate.getDate() - ADMIN_CONFIG.AUTO_APPROVAL_DAYS - 1);
    updateMockGuide(guide.id, {
      createdAt: oldDate,
      verificationStatus: VerificationStatus.PENDING_VERIFICATION,
    });

    // Process auto-approvals
    const result = await AdminServices.processAutoApprovals();
    expect(result.autoApproved).toBeDefined();

    // Find if our guide was auto-approved
    const autoApproved = result.autoApproved.find((g) => g.email === 'autoapprove@example.com');
    expect(autoApproved).toBeDefined();

    // Verify guide status
    const updatedGuide = getMockGuideById(guide.id);
    expect(updatedGuide?.verificationStatus).toBe(VerificationStatus.VERIFIED);

    // Verify notification
    const notifications = getMockNotifications();
    const autoNotification = notifications.find(
      (n) => n.userId === guide.id && n.type === NotificationType.GUIDE_AUTO_APPROVED
    );
    expect(autoNotification).toBeDefined();
  });

  it('should track approval statistics', async () => {
    // Admin login
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );

    // Get stats
    const stats = await AdminServices.getApprovalStats(loginResult.admin!.id);

    expect(stats).toHaveProperty('pending');
    expect(stats).toHaveProperty('documentsRequested');
    expect(stats).toHaveProperty('approvedToday');
    expect(stats).toHaveProperty('approvedThisWeek');
    expect(stats).toHaveProperty('approvedThisMonth');
    expect(stats).toHaveProperty('rejectedThisMonth');
    expect(stats).toHaveProperty('averageApprovalTime');
  });

  it('should create audit logs for all admin actions', async () => {
    // Admin login
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );

    // Register and approve a guide
    const guide = await GuideServices.registerGuide({
      email: 'auditguide@example.com',
      phone: '+966501234571',
      password: 'SecurePassword123!',
      firstName: 'Audit',
      lastName: 'Guide',
    });

    updateMockGuide(guide.id, {
      verificationStatus: VerificationStatus.PENDING_VERIFICATION,
    });

    await AdminServices.approveGuide(loginResult.admin!.id, guide.id);

    // Check audit logs
    const auditLogs = getMockAuditLogs();

    // Should have login audit logs
    const loginLogs = auditLogs.filter((log) => log.action === 'admin_login');
    expect(loginLogs.length).toBeGreaterThan(0);

    // Should have first login log
    const firstLoginLogs = auditLogs.filter((log) => log.action === 'admin_first_login');
    expect(firstLoginLogs.length).toBeGreaterThan(0);

    // Should have approval log
    const approvalLogs = auditLogs.filter(
      (log) => log.action === 'approve_guide' && log.targetId === guide.id
    );
    expect(approvalLogs.length).toBe(1);
  });

  it('should handle admin session management', async () => {
    // Login
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );

    // Get session
    const session = await AdminServices.getAdminSession(loginResult.admin!.id);
    expect(session.isActive).toBe(true);
    expect(session.token).toBe(loginResult.token);

    // Logout
    await AdminServices.logoutAdmin(loginResult.admin!.id);

    // Session should be invalid after logout
    await expect(
      AdminServices.getAdminSession(loginResult.admin!.id)
    ).rejects.toThrow('No active session found');
  });
});
