import { User } from './User';

/**
 * Verification status for guides
 */
export enum VerificationStatus {
  PENDING = 'pending',
  PENDING_VERIFICATION = 'pending_verification',
  SUBMITTED = 'submitted',
  DOCUMENTS_REQUESTED = 'documents_requested',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

/**
 * Document request tracking for guides
 */
export interface DocumentRequest {
  types: string[];
  message: string;
  requestedAt: Date;
  requestedBy: string;
  deadline?: Date;
}

/**
 * Social links for guide profile
 */
export interface SocialLinks {
  instagram?: string;
  twitter?: string;
  facebook?: string;
  linkedin?: string;
  website?: string;
}

/**
 * Guide entity - extends User with guide-specific fields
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
  /** Cover image URL */
  coverImage?: string;
  /** Whether the guide is verified */
  isVerified: boolean;
  /** Verification status */
  verificationStatus: VerificationStatus;
  /** When verification was submitted */
  verificationSubmittedAt?: Date;
  /** When verification was processed */
  verificationProcessedAt?: Date;
  /** Who processed the verification (adminId or 'SYSTEM') */
  verificationProcessedBy?: string;
  /** Reason for rejection if rejected */
  rejectionReason?: string;
  /** When the guide becomes eligible for auto-approval */
  autoApprovalEligibleAt?: Date;
  /** Document request tracking */
  documentRequest?: DocumentRequest;
  /** Verification documents submitted */
  verificationDocuments?: string[];
  /** Guide's IBAN for payments */
  iban?: string;
  /** Available hours schedule */
  availableHours: AvailableHours;
  /** Number of completed tours */
  completedTours: number;
  /** Total review count */
  reviewCount: number;
  /** Social media links */
  socialLinks?: SocialLinks;
  /** Whether email is verified */
  isEmailVerified: boolean;
  /** Email verification token */
  emailVerificationToken?: string;
  /** Password reset token */
  resetPasswordToken?: string;
  /** Password reset token expiry */
  resetPasswordExpiry?: Date;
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

/**
 * Public guide profile (excludes sensitive data)
 */
export interface PublicGuideProfile {
  id: string;
  firstName: string;
  lastName: string;
  bio: string;
  languages: string[];
  specialties: string[];
  hourlyRate: number;
  rating: number;
  profileImage?: string;
  coverImage?: string;
  isVerified: boolean;
  completedTours: number;
  reviewCount: number;
  socialLinks?: SocialLinks;
}

/**
 * Guide profile (for guide's own view, includes more details)
 */
export interface GuideProfile extends PublicGuideProfile {
  email: string;
  phone: string;
  verificationStatus: VerificationStatus;
  availableHours: AvailableHours;
  iban?: string;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
