import { NotificationType } from '../types/enums';

/**
 * Notification entity
 */
export interface Notification {
  /** Unique identifier */
  id: string;
  /** ID of the user receiving the notification */
  userId: string;
  /** Type of notification */
  type: NotificationType;
  /** Notification title */
  title: string;
  /** Notification message */
  message: string;
  /** Additional data (e.g., booking ID, trip ID) */
  data?: Record<string, unknown>;
  /** Whether notification has been read */
  isRead: boolean;
  /** Timestamp when notification was created */
  createdAt: Date;
}
