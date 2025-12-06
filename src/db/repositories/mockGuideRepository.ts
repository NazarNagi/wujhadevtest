/**
 * Mock Guide Repository - In-memory implementation
 * Uses mock data stores for development and testing
 */

import { Guide, VerificationStatus, AvailableHours } from '../../models/Guide';
import { UserRole } from '../../types/enums';
import {
    getMockGuides,
    getMockGuideById,
    getMockGuideByEmail,
    addMockGuide,
    updateMockGuide,
    mockGuides,
} from '../../repositories/mockData/guides';
import { generateId } from '../../utils/generators';

const defaultAvailableHours: AvailableHours = {
    sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    friday: { isAvailable: false, slots: [] },
    saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
};

export interface CreateGuideDTO {
    email: string;
    phone: string;
    password: string;
    firstName: string;
    lastName: string;
    bio: string;
    languages?: string[];
    specialties?: string[];
    hourlyRate?: number;
}

export const mockGuideRepository = {
    /**
     * Find guide by ID
     */
    async findById(id: string): Promise<Guide | null> {
        const guide = getMockGuideById(id);
        if (!guide || guide.deletedAt) return null;
        return guide;
    },

    /**
     * Find guide by email
     */
    async findByEmail(email: string): Promise<Guide | null> {
        const guide = getMockGuideByEmail(email);
        if (!guide || guide.deletedAt) return null;
        return guide;
    },

    /**
     * Create a new guide
     */
    async create(data: CreateGuideDTO): Promise<Guide> {
        const newGuide: Guide = {
            id: generateId(),
            email: data.email.toLowerCase(),
            phone: data.phone,
            password: data.password,
            role: UserRole.GUIDE,
            firstName: data.firstName,
            lastName: data.lastName,
            bio: data.bio,
            languages: data.languages || ['Arabic'],
            specialties: data.specialties || [],
            hourlyRate: data.hourlyRate || 200,
            rating: 0,
            isVerified: false,
            verificationStatus: VerificationStatus.PENDING,
            availableHours: defaultAvailableHours,
            completedTours: 0,
            reviewCount: 0,
            isEmailVerified: false,
            accountStatus: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        addMockGuide(newGuide);
        return newGuide;
    },

    /**
     * Update guide
     */
    async update(id: string, data: Partial<Guide>): Promise<Guide | null> {
        const guide = getMockGuideById(id);
        if (!guide) return null;

        const updated = updateMockGuide(id, data);
        return updated || null;
    },

    /**
     * Update password
     */
    async updatePassword(id: string, hashedPassword: string): Promise<boolean> {
        const updated = updateMockGuide(id, { password: hashedPassword });
        return !!updated;
    },

    /**
     * Verify email
     */
    async verifyEmail(id: string): Promise<boolean> {
        const updated = updateMockGuide(id, {
            isEmailVerified: true,
            emailVerificationToken: undefined
        });
        return !!updated;
    },

    /**
     * Get all guides (for admin)
     */
    async findAll(limit = 50, offset = 0): Promise<{ guides: Guide[]; total: number }> {
        const allGuides = getMockGuides().filter(g => !g.deletedAt);
        const total = allGuides.length;
        const guides = allGuides.slice(offset, offset + limit);

        return { guides, total };
    },

    /**
     * Get pending guides (for admin approval)
     */
    async findPending(): Promise<Guide[]> {
        return getMockGuides().filter(
            g => g.verificationStatus === VerificationStatus.PENDING && !g.deletedAt
        );
    },

    /**
     * Get verified guides (for public listing)
     */
    async findVerified(limit = 50, offset = 0): Promise<{ guides: Guide[]; total: number }> {
        const verifiedGuides = getMockGuides().filter(
            g => g.isVerified && g.accountStatus === 'active' && !g.deletedAt
        );
        const total = verifiedGuides.length;
        const guides = verifiedGuides.slice(offset, offset + limit);

        return { guides, total };
    },

    /**
     * Approve guide
     */
    async approve(id: string, adminId: string): Promise<Guide | null> {
        const updated = updateMockGuide(id, {
            isVerified: true,
            verificationStatus: VerificationStatus.VERIFIED,
            verificationProcessedAt: new Date(),
            verificationProcessedBy: adminId,
        });
        return updated || null;
    },

    /**
     * Reject guide
     */
    async reject(id: string, adminId: string, reason: string): Promise<Guide | null> {
        const updated = updateMockGuide(id, {
            isVerified: false,
            verificationStatus: VerificationStatus.REJECTED,
            verificationProcessedAt: new Date(),
            verificationProcessedBy: adminId,
            rejectionReason: reason,
        });
        return updated || null;
    },

    /**
     * Suspend guide account
     */
    async suspend(id: string, adminId: string, reason: string): Promise<Guide | null> {
        const updated = updateMockGuide(id, {
            accountStatus: 'suspended',
            suspendedAt: new Date(),
            suspendedBy: adminId,
            suspensionReason: reason,
        });
        return updated || null;
    },

    /**
     * Reactivate guide account
     */
    async reactivate(id: string): Promise<Guide | null> {
        const updated = updateMockGuide(id, {
            accountStatus: 'active',
            suspendedAt: undefined,
            suspendedBy: undefined,
            suspensionReason: undefined,
        });
        return updated || null;
    },

    /**
     * Soft delete guide
     */
    async softDelete(id: string, adminId: string, reason: string): Promise<boolean> {
        const updated = updateMockGuide(id, {
            accountStatus: 'deleted',
            deletedAt: new Date(),
            deletedBy: adminId,
            deletionReason: reason,
        });
        return !!updated;
    },

    /**
     * Update verification documents
     */
    async updateDocuments(id: string, documents: string[]): Promise<Guide | null> {
        const updated = updateMockGuide(id, {
            verificationDocuments: documents,
            verificationStatus: VerificationStatus.SUBMITTED,
            verificationSubmittedAt: new Date(),
        });
        return updated || null;
    },
};

export default mockGuideRepository;
