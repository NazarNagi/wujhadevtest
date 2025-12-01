/**
 * Notification Service for Guide
 * Handles guide notifications
 */

import { Notification } from '../../models/Notification';
import { NotificationFilters, NotificationPreferences } from '../../types/dto';
import { getMockGuideById } from '../../repositories/mockData/guides';
import {
  getMockNotificationsByUser,
  getMockNotificationById,
  updateMockNotification,
} from '../../repositories/mockData/stores';

/**
 * Custom error class for notification errors
 */
export class GuideNotificationError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'GuideNotificationError';
  }
}

/**
 * Gets notifications for a guide
 * @param guideId - Guide ID
 * @param filters - Optional filters
 * @returns List of notifications
 */
export async function getNotifications(
  guideId: string,
  filters?: NotificationFilters
): Promise<Notification[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideNotificationError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  let notifications = getMockNotificationsByUser(guideId);

  // Apply filters
  if (filters?.isRead !== undefined) {
    notifications = notifications.filter((n) => n.isRead === filters.isRead);
  }

  if (filters?.type) {
    notifications = notifications.filter((n) => n.type === filters.type);
  }

  // Sort by date descending
  notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const start = (page - 1) * limit;

  return notifications.slice(start, start + limit);
}

/**
 * Marks a notification as read
 * @param guideId - Guide ID
 * @param notificationId - Notification ID
 */
export async function markAsRead(guideId: string, notificationId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideNotificationError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const notification = getMockNotificationById(notificationId);
  if (!notification) {
    throw new GuideNotificationError('Notification not found', 'NOTIFICATION_NOT_FOUND');
  }

  if (notification.userId !== guideId) {
    throw new GuideNotificationError('Unauthorized: This is not your notification', 'UNAUTHORIZED');
  }

  updateMockNotification(notificationId, { isRead: true });
}

/**
 * Marks all notifications as read for a guide
 * @param guideId - Guide ID
 */
export async function markAllAsRead(guideId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideNotificationError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const notifications = getMockNotificationsByUser(guideId);

  for (const notification of notifications) {
    if (!notification.isRead) {
      updateMockNotification(notification.id, { isRead: true });
    }
  }
}

/**
 * Gets unread notification count for a guide
 * @param guideId - Guide ID
 * @returns Unread count
 */
export async function getUnreadCount(guideId: string): Promise<number> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideNotificationError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const notifications = getMockNotificationsByUser(guideId);
  return notifications.filter((n) => !n.isRead).length;
}

/**
 * Updates notification preferences for a guide
 * @param guideId - Guide ID
 * @param preferences - Notification preferences
 */
export async function updateNotificationPreferences(
  guideId: string,
  preferences: NotificationPreferences
): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideNotificationError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // In a real implementation, this would store preferences in a database
  // For mock, we just log the update
  console.log(`[NOTIFICATION] Updated preferences for guide ${guideId}:`, preferences);
}
