/**
 * Notification Service
 * Handles notification management for registered tourists only
 */

import { Notification } from '../../models/Notification';
import { NotificationFilters, NotificationPreferences } from '../../types/dto';
import { NotificationType } from '../../types/enums';
import {
  getMockNotificationById,
  getMockNotificationsByUser,
  addMockNotification,
  updateMockNotification,
} from '../../repositories/mockData/stores';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import { generateId } from '../../utils/generators';
import { PAGINATION } from '../../config/constants';

/**
 * Custom error class for notification errors
 */
export class NotificationError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'NotificationError';
  }
}

// In-memory store for notification preferences
const notificationPreferences: Map<string, NotificationPreferences> = new Map();

/**
 * Gets notifications for a tourist
 * @param touristId - Tourist ID
 * @param filters - Optional filters
 * @returns List of notifications
 */
export async function getNotifications(
  touristId: string,
  filters?: NotificationFilters
): Promise<Notification[]> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new NotificationError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  let notifications = getMockNotificationsByUser(touristId);

  // Apply read filter
  if (filters?.isRead !== undefined) {
    notifications = notifications.filter((n) => n.isRead === filters.isRead);
  }

  // Apply type filter
  if (filters?.type) {
    notifications = notifications.filter((n) => n.type === filters.type);
  }

  // Sort by creation date (most recent first)
  notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Apply pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || PAGINATION.DEFAULT_LIMIT;
  const startIndex = (page - 1) * limit;
  notifications = notifications.slice(startIndex, startIndex + limit);

  return notifications;
}

/**
 * Marks a notification as read
 * @param touristId - Tourist ID
 * @param notificationId - Notification ID
 * @throws NotificationError if operation fails
 */
export async function markAsRead(touristId: string, notificationId: string): Promise<void> {
  const notification = getMockNotificationById(notificationId);
  if (!notification) {
    throw new NotificationError('Notification not found', 'NOT_FOUND');
  }

  // Verify ownership
  if (notification.userId !== touristId) {
    throw new NotificationError('Unauthorized access to notification', 'UNAUTHORIZED');
  }

  updateMockNotification(notificationId, { isRead: true });
}

/**
 * Marks all notifications as read
 * @param touristId - Tourist ID
 */
export async function markAllAsRead(touristId: string): Promise<void> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new NotificationError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  const notifications = getMockNotificationsByUser(touristId);
  for (const notification of notifications) {
    if (!notification.isRead) {
      updateMockNotification(notification.id, { isRead: true });
    }
  }
}

/**
 * Gets the count of unread notifications
 * @param touristId - Tourist ID
 * @returns Number of unread notifications
 */
export async function getUnreadCount(touristId: string): Promise<number> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new NotificationError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  const notifications = getMockNotificationsByUser(touristId);
  return notifications.filter((n) => !n.isRead).length;
}

/**
 * Updates notification preferences
 * @param touristId - Tourist ID
 * @param preferences - New preferences
 */
export async function updateNotificationPreferences(
  touristId: string,
  preferences: NotificationPreferences
): Promise<void> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new NotificationError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  notificationPreferences.set(touristId, preferences);
}

/**
 * Gets notification preferences
 * @param touristId - Tourist ID
 * @returns Notification preferences
 */
export async function getNotificationPreferences(touristId: string): Promise<NotificationPreferences> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new NotificationError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Return stored preferences or defaults
  return (
    notificationPreferences.get(touristId) || {
      bookingUpdates: true,
      paymentUpdates: true,
      tripReminders: true,
      promotions: true,
      emailNotifications: true,
      pushNotifications: true,
    }
  );
}

/**
 * Creates a new notification
 * @param userId - User ID to notify
 * @param type - Notification type
 * @param title - Notification title
 * @param message - Notification message
 * @param data - Additional data
 * @returns Created notification
 */
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  data?: Record<string, unknown>
): Promise<Notification> {
  const notification: Notification = {
    id: generateId(),
    userId,
    type,
    title,
    message,
    data,
    isRead: false,
    createdAt: new Date(),
  };

  addMockNotification(notification);

  return notification;
}

/**
 * Deletes a notification
 * @param touristId - Tourist ID
 * @param notificationId - Notification ID
 * @throws NotificationError if operation fails
 */
export async function deleteNotification(touristId: string, notificationId: string): Promise<void> {
  const notification = getMockNotificationById(notificationId);
  if (!notification) {
    throw new NotificationError('Notification not found', 'NOT_FOUND');
  }

  // Verify ownership
  if (notification.userId !== touristId) {
    throw new NotificationError('Unauthorized access to notification', 'UNAUTHORIZED');
  }

  // For mock implementation, we just mark it as read (since we don't have delete in mock)
  // In a real implementation, this would delete from the database
  updateMockNotification(notificationId, { isRead: true });
}

/**
 * Gets notification summary (counts by type)
 * @param touristId - Tourist ID
 * @returns Summary of notifications by type
 */
export async function getNotificationSummary(
  touristId: string
): Promise<{ total: number; unread: number; byType: Record<string, number> }> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new NotificationError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  const notifications = getMockNotificationsByUser(touristId);
  const unread = notifications.filter((n) => !n.isRead).length;

  const byType: Record<string, number> = {};
  for (const notification of notifications) {
    byType[notification.type] = (byType[notification.type] || 0) + 1;
  }

  return {
    total: notifications.length,
    unread,
    byType,
  };
}
