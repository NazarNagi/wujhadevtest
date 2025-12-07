/**
 * Trip Management Service Tests
 */

import * as TripManagementService from '../../../src/services/admin/tripManagementService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockGuides } from '../../../src/repositories/mockData/guides';
import { resetMockNotifications, getMockNotifications } from '../../../src/repositories/mockData/stores';
import { NotificationType, TripStatus } from '../../../src/types/enums';

describe('Trip Management Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockGuides();
    resetMockNotifications();
    TripManagementService.resetMutableTrips();

    // Login admin to get valid admin ID
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('getAllTrips', () => {
    it('should return list of trips', async () => {
      const result = await TripManagementService.getAllTrips(adminId);

      expect(result.data).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter trips by status', async () => {
      const result = await TripManagementService.getAllTrips(adminId, {
        status: TripStatus.PUBLISHED,
      });

      expect(result.data.every((t) => t.status === TripStatus.PUBLISHED)).toBe(true);
    });

    it('should filter trips by destination', async () => {
      const result = await TripManagementService.getAllTrips(adminId, {
        destination: 'AlUla',
      });

      expect(result.data.every((t) => t.destination.includes('AlUla'))).toBe(true);
    });

    it('should search trips by title or destination', async () => {
      const result = await TripManagementService.getAllTrips(adminId, {
        search: 'Heritage',
      });

      expect(result.data.length).toBeGreaterThan(0);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        TripManagementService.getAllTrips('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getAdminTripDetails', () => {
    it('should return detailed trip information', async () => {
      const details = await TripManagementService.getAdminTripDetails(adminId, 'trip-001');

      expect(details.id).toBe('trip-001');
      expect(details.title).toBeDefined();
      expect(details.description).toBeDefined();
      expect(details.guideName).toBeDefined();
    });

    it('should throw error for non-existent trip', async () => {
      await expect(
        TripManagementService.getAdminTripDetails(adminId, 'non-existent-trip')
      ).rejects.toThrow('Trip not found');
    });
  });

  describe('suspendTrip', () => {
    it('should suspend a trip', async () => {
      const suspendedTrip = await TripManagementService.suspendTrip(
        adminId,
        'trip-001',
        'Policy violation'
      );

      expect(suspendedTrip.isSuspended).toBe(true);
      expect(suspendedTrip.suspendedBy).toBe(adminId);
      expect(suspendedTrip.suspensionReason).toBe('Policy violation');
    });

    it('should create audit log when suspending', async () => {
      await TripManagementService.suspendTrip(
        adminId,
        'trip-001',
        'Test suspension'
      );

      const auditLogs = getMockAuditLogs();
      const suspendLog = auditLogs.find(
        (l) => l.action === 'suspend_trip' && l.targetId === 'trip-001'
      );
      expect(suspendLog).toBeDefined();
    });

    it('should send notification to guide when suspending', async () => {
      await TripManagementService.suspendTrip(
        adminId,
        'trip-001',
        'Test suspension'
      );

      const notifications = getMockNotifications();
      const suspendNotification = notifications.find(
        (n) => n.type === NotificationType.TRIP_SUSPENDED
      );
      expect(suspendNotification).toBeDefined();
    });

    it('should throw error when suspending without reason', async () => {
      await expect(
        TripManagementService.suspendTrip(adminId, 'trip-001', '')
      ).rejects.toThrow('Suspension reason is required');
    });

    it('should throw error when suspending already suspended trip', async () => {
      await TripManagementService.suspendTrip(
        adminId,
        'trip-001',
        'First suspension'
      );

      await expect(
        TripManagementService.suspendTrip(adminId, 'trip-001', 'Second suspension')
      ).rejects.toThrow('Trip is already suspended');
    });
  });

  describe('reactivateTrip', () => {
    it('should reactivate a suspended trip', async () => {
      // First suspend the trip
      await TripManagementService.suspendTrip(
        adminId,
        'trip-001',
        'Test suspension'
      );

      // Then reactivate
      const reactivatedTrip = await TripManagementService.reactivateTrip(
        adminId,
        'trip-001',
        'Issue resolved'
      );

      expect(reactivatedTrip.isSuspended).toBe(false);
      expect(reactivatedTrip.suspendedAt).toBeUndefined();
    });

    it('should throw error when reactivating non-suspended trip', async () => {
      await expect(
        TripManagementService.reactivateTrip(adminId, 'trip-001')
      ).rejects.toThrow('Trip is not suspended');
    });
  });

  describe('deleteTrip', () => {
    it('should delete a trip', async () => {
      await TripManagementService.deleteTrip(
        adminId,
        'trip-001',
        'Content policy violation'
      );

      const trip = await TripManagementService.getAdminTripDetails(adminId, 'trip-001');
      expect(trip.status).toBe(TripStatus.CANCELLED);
    });

    it('should throw error when deleting without reason', async () => {
      await expect(
        TripManagementService.deleteTrip(adminId, 'trip-001', '')
      ).rejects.toThrow('Deletion reason is required');
    });
  });

  describe('featureTrip', () => {
    it('should feature a trip', async () => {
      const featuredTrip = await TripManagementService.featureTrip(
        adminId,
        'trip-001',
        7
      );

      expect(featuredTrip.isFeatured).toBe(true);
      expect(featuredTrip.featuredBy).toBe(adminId);
      expect(featuredTrip.featuredUntil).toBeDefined();
    });

    it('should create audit log when featuring', async () => {
      await TripManagementService.featureTrip(adminId, 'trip-001');

      const auditLogs = getMockAuditLogs();
      const featureLog = auditLogs.find(
        (l) => l.action === 'feature_trip' && l.targetId === 'trip-001'
      );
      expect(featureLog).toBeDefined();
    });

    it('should send notification to guide when featuring', async () => {
      await TripManagementService.featureTrip(adminId, 'trip-001');

      const notifications = getMockNotifications();
      const featureNotification = notifications.find(
        (n) => n.type === NotificationType.TRIP_FEATURED
      );
      expect(featureNotification).toBeDefined();
    });

    it('should throw error when featuring already featured trip', async () => {
      await TripManagementService.featureTrip(adminId, 'trip-001');

      await expect(
        TripManagementService.featureTrip(adminId, 'trip-001')
      ).rejects.toThrow('Trip is already featured');
    });
  });

  describe('unfeatureTrip', () => {
    it('should unfeature a featured trip', async () => {
      // First feature the trip
      await TripManagementService.featureTrip(adminId, 'trip-001');

      // Then unfeature
      const unfeaturedTrip = await TripManagementService.unfeatureTrip(
        adminId,
        'trip-001'
      );

      expect(unfeaturedTrip.isFeatured).toBe(false);
      expect(unfeaturedTrip.featuredAt).toBeUndefined();
    });

    it('should throw error when unfeaturing non-featured trip', async () => {
      await expect(
        TripManagementService.unfeatureTrip(adminId, 'trip-001')
      ).rejects.toThrow('Trip is not featured');
    });
  });

  describe('getTripStats', () => {
    it('should return trip statistics', async () => {
      const stats = await TripManagementService.getTripStats(adminId);

      expect(stats.total).toBeDefined();
      expect(stats.published).toBeDefined();
      expect(stats.draft).toBeDefined();
      expect(stats.cancelled).toBeDefined();
      expect(stats.suspended).toBeDefined();
      expect(stats.featured).toBeDefined();
      expect(stats.totalBookings).toBeDefined();
      expect(stats.averageRating).toBeDefined();
    });
  });
});
