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
 * Document request information
 */
export interface DocumentRequest {
  /** Types of documents requested */
  types: string[];
  /** Message to the guide explaining what's needed */
  message: string;
  /** Timestamp when documents were requested */
  requestedAt: Date;
  /** Admin ID who requested the documents */
  requestedBy: string;
  /** Optional deadline for document submission */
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
  /** Timestamp when verification documents were submitted */
  verificationSubmittedAt?: Date;
  /** Timestamp when verification was processed */
  verificationProcessedAt?: Date;
  /** Admin ID who processed the verification */
  verificationProcessedBy?: string;
  /** Reason for rejection (if rejected) */
  rejectionReason?: string;
  /** Date when auto-approval becomes eligible */
  autoApprovalEligibleAt?: Date;
  /** Document request information */
  documentRequest?: DocumentRequest;
  /** Account status */
  accountStatus?: GuideAccountStatus;
  /** Timestamp when account was suspended */
  suspendedAt?: Date;
  /** Admin ID who suspended the account */
  suspendedBy?: string;
  /** Reason for suspension */
  suspensionReason?: string;
  /** Timestamp when account was deleted */
  deletedAt?: Date;
  /** Admin ID who deleted the account */
  deletedBy?: string;
  /** Reason for deletion */
  deletionReason?: string;
}

/**
 * Account status types for guides
 */
export type GuideAccountStatus = 'active' | 'suspended' | 'deleted';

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
