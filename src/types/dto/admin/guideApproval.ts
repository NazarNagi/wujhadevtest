/**
 * Guide Approval DTOs
 */

import { VerificationStatus } from '../../../models/Guide';

/**
 * Guide application for admin review
 */
export interface GuideApplication {
  /** Application ID */
  id: string;
  /** Guide ID */
  guideId: string;
  /** Guide's first name */
  firstName: string;
  /** Guide's last name */
  lastName: string;
  /** Guide's email */
  email: string;
  /** Guide's phone */
  phone: string;
  /** Guide's bio */
  bio: string;
  /** Languages the guide speaks */
  languages: string[];
  /** Guide's specialties */
  specialties: string[];
  /** Date application was submitted */
  submittedAt: Date;
  /** Current verification status */
  status: VerificationStatus;
  /** Verification documents URLs */
  verificationDocuments: string[];
  /** Date when auto-approval will trigger */
  autoApprovalDate: Date;
  /** Days remaining until auto-approval */
  daysUntilAutoApproval: number;
}

/**
 * Detailed guide application (includes additional info)
 */
export interface GuideApplicationDetails extends GuideApplication {
  /** Guide's hourly rate */
  hourlyRate: number;
  /** Profile image URL */
  profileImage?: string;
  /** Social links */
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    website?: string;
  };
  /** Document request information (if any) */
  documentRequest?: {
    types: string[];
    message: string;
    requestedAt: Date;
    requestedBy: string;
    deadline?: Date;
  };
  /** Account creation date */
  createdAt: Date;
  /** Email verification status */
  isEmailVerified: boolean;
}

/**
 * Filters for guide applications
 */
export interface GuideApplicationFilters {
  /** Filter by status */
  status?: VerificationStatus;
  /** Sort by field */
  sortBy?: 'createdAt' | 'name';
  /** Sort order */
  order?: 'asc' | 'desc';
  /** Page number */
  page?: number;
  /** Items per page */
  limit?: number;
}

/**
 * Request additional documents DTO
 */
export interface RequestDocumentsDTO {
  /** Types of documents to request */
  documentTypes: string[];
  /** Message to the guide */
  message: string;
  /** Optional deadline for submission */
  deadline?: Date;
}

/**
 * Approval statistics
 */
export interface ApprovalStats {
  /** Number of pending applications */
  pending: number;
  /** Number of applications with documents requested */
  documentsRequested: number;
  /** Guides approved today */
  approvedToday: number;
  /** Guides approved this week */
  approvedThisWeek: number;
  /** Guides approved this month */
  approvedThisMonth: number;
  /** Guides rejected this month */
  rejectedThisMonth: number;
  /** Average approval time in hours */
  averageApprovalTime: number;
}

/**
 * Auto-approval processing result
 */
export interface AutoApprovalResult {
  /** Number of guides processed */
  processed: number;
  /** Guides that were auto-approved */
  autoApproved: {
    guideId: string;
    firstName: string;
    lastName: string;
    email: string;
  }[];
  /** Errors encountered during processing */
  errors: {
    guideId: string;
    error: string;
  }[];
  /** Timestamp when processing completed */
  processedAt: Date;
}
