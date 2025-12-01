import { User } from './User';

/**
 * Guide entity - extends User with guide-specific fields
 * Note: Detailed implementation in Phase 3
 */
export interface Guide extends User {
  /** Guide's first name */
  firstName: string;
  /** Guide's last name */
  lastName: string;
  /** Guide's biography */
  bio: string;
  /** Languages the guide speaks */
  languages: string[];
  /** Guide's specialties (e.g., History, Adventure, Food) */
  specialties: string[];
  /** Hourly rate in SAR */
  hourlyRate: number;
  /** Average rating (1-5) */
  rating: number;
  /** Profile image URL */
  profileImage?: string;
  /** Whether the guide is verified */
  isVerified: boolean;
  /** Guide's IBAN for payments */
  iban?: string;
  /** Available hours schedule */
  availableHours: AvailableHours;
  /** Number of completed tours */
  completedTours: number;
  /** Total review count */
  reviewCount: number;
}

/**
 * Guide's available hours by day of week
 */
export interface AvailableHours {
  [dayOfWeek: string]: {
    isAvailable: boolean;
    slots: {
      start: string; // HH:mm format
      end: string; // HH:mm format
    }[];
  };
}
