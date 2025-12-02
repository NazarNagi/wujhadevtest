/**
 * Tests for Guide Notification Service
 */

import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  updateNotificationPreferences,
  GuideNotificationError,
} from '../../../src/services/guide/notificationService';
import { resetMockGuides, addMockGuide } from '../../../src/repositories/mockData/guides';
import { resetAllMockStores, addMockNotification, getMockNotificationsByUser } from '../../../src/repositories/mockData/stores';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole, NotificationType } from '../../../src/types/enums';

describe('Guide Notification Service', () => {
  const testGuideId = 'guide-notif-001';

  const testGuide = {
    id: testGuideId,
    email: 'notif.guide@test.com',
    phone: '+966501234567',
    password: 'hashed_password',
    role: UserRole.GUIDE,
    firstName: 'Notif',
    lastName: 'Guide',
    bio: 'Test guide for notifications',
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
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    resetMockGuides();
    resetAllMockStores();
    addMockGuide(testGuide as any);

    // Add some notifications
    addMockNotification({
      id: 'notif-001',
      userId: testGuideId,
      type: NotificationType.BOOKING_CONFIRMED,
      title: 'New Booking Request',
      message: 'You have a new booking request',
      data: { bookingId: 'booking-001' },
      isRead: false,
      createdAt: new Date('2024-01-20T10:00:00'),
    });
    addMockNotification({
      id: 'notif-002',
      userId: testGuideId,
      type: NotificationType.BOOKING_CONFIRMED,
      title: 'Booking Confirmed',
      message: 'Your booking has been confirmed',
      data: { bookingId: 'booking-002' },
      isRead: true,
      createdAt: new Date('2024-01-19T10:00:00'),
    });
    addMockNotification({
      id: 'notif-003',
      userId: testGuideId,
      type: NotificationType.REVIEW_RESPONSE,
      title: 'New Review',
      message: 'You received a new review',
      data: { reviewId: 'review-001' },
      isRead: false,
      createdAt: new Date('2024-01-18T10:00:00'),
    });
  });

  describe('getNotifications', () => {
    it('should return notifications for guide', async () => {
      const notifications = await getNotifications(testGuideId);
      expect(notifications.length).toBeGreaterThanOrEqual(3);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getNotifications('non-existent')).rejects.toThrow(
        GuideNotificationError
      );
    });

    it('should filter by read status', async () => {
      const unreadNotifications = await getNotifications(testGuideId, { isRead: false });
      unreadNotifications.forEach(n => expect(n.isRead).toBe(false));
    });

    it('should filter by type', async () => {
      const bookingNotifications = await getNotifications(testGuideId, {
        type: NotificationType.BOOKING_CONFIRMED,
      });
      bookingNotifications.forEach(n => expect(n.type).toBe(NotificationType.BOOKING_CONFIRMED));
    });

    it('should sort by date descending', async () => {
      const notifications = await getNotifications(testGuideId);
      
      for (let i = 1; i < notifications.length; i++) {
        const prev = new Date(notifications[i - 1].createdAt).getTime();
        const curr = new Date(notifications[i].createdAt).getTime();
        expect(prev).toBeGreaterThanOrEqual(curr);
      }
    });

    it('should support pagination', async () => {
      const page1 = await getNotifications(testGuideId, { page: 1, limit: 1 });
      const page2 = await getNotifications(testGuideId, { page: 2, limit: 1 });
      
      expect(page1.length).toBeLessThanOrEqual(1);
      expect(page2.length).toBeLessThanOrEqual(1);
      
      if (page1.length > 0 && page2.length > 0) {
        expect(page1[0].id).not.toBe(page2[0].id);
      }
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      await markAsRead(testGuideId, 'notif-001');

      const notifications = getMockNotificationsByUser(testGuideId);
      const notification = notifications.find(n => n.id === 'notif-001');
      expect(notification?.isRead).toBe(true);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(markAsRead('non-existent', 'notif-001')).rejects.toThrow(
        GuideNotificationError
      );
    });

    it('should throw error for non-existent notification', async () => {
      await expect(markAsRead(testGuideId, 'non-existent')).rejects.toThrow(
        GuideNotificationError
      );
    });

    it('should throw error when notification belongs to different user', async () => {
      addMockNotification({
        id: 'notif-other-001',
        userId: 'other-user',
        type: NotificationType.BOOKING_CONFIRMED,
        title: 'Other Notification',
        message: 'This belongs to another user',
        data: {},
        isRead: false,
        createdAt: new Date(),
      });

      await expect(markAsRead(testGuideId, 'notif-other-001')).rejects.toThrow(
        GuideNotificationError
      );
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read', async () => {
      await markAllAsRead(testGuideId);

      const notifications = getMockNotificationsByUser(testGuideId);
      notifications.forEach(n => expect(n.isRead).toBe(true));
    });

    it('should throw error for non-existent guide', async () => {
      await expect(markAllAsRead('non-existent')).rejects.toThrow(
        GuideNotificationError
      );
    });

    it('should not affect other users notifications', async () => {
      const otherUserId = 'other-user-id';
      addMockNotification({
        id: 'notif-other-002',
        userId: otherUserId,
        type: NotificationType.BOOKING_CONFIRMED,
        title: 'Other User Notification',
        message: 'Should remain unread',
        data: {},
        isRead: false,
        createdAt: new Date(),
      });

      await markAllAsRead(testGuideId);

      const otherNotifications = getMockNotificationsByUser(otherUserId);
      const unread = otherNotifications.find(n => n.id === 'notif-other-002');
      expect(unread?.isRead).toBe(false);
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread notification count', async () => {
      const count = await getUnreadCount(testGuideId);
      expect(count).toBe(2); // notif-001 and notif-003 are unread
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getUnreadCount('non-existent')).rejects.toThrow(
        GuideNotificationError
      );
    });

    it('should return 0 when all notifications are read', async () => {
      await markAllAsRead(testGuideId);

      const count = await getUnreadCount(testGuideId);
      expect(count).toBe(0);
    });

    it('should update count when notification is marked as read', async () => {
      const countBefore = await getUnreadCount(testGuideId);
      await markAsRead(testGuideId, 'notif-001');
      const countAfter = await getUnreadCount(testGuideId);

      expect(countAfter).toBe(countBefore - 1);
    });
  });

  describe('updateNotificationPreferences', () => {
    it('should update notification preferences', async () => {
      const preferences = {
        bookingUpdates: true,
        paymentUpdates: true,
        tripReminders: true,
        promotions: false,
        emailNotifications: true,
        pushNotifications: false,
      };

      // This function currently just logs, so we test it doesn't throw
      await expect(
        updateNotificationPreferences(testGuideId, preferences)
      ).resolves.not.toThrow();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        updateNotificationPreferences('non-existent', {
          bookingUpdates: true,
          paymentUpdates: true,
          tripReminders: true,
          promotions: false,
          emailNotifications: true,
          pushNotifications: false,
        })
      ).rejects.toThrow(GuideNotificationError);
    });
  });
});
