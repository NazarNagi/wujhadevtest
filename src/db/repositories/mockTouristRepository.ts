/**
 * Mock Tourist Repository - In-memory implementation
 * Uses mock data stores for development and testing
 */

import { Tourist } from '../../models/Tourist';
import { UserRole } from '../../types/enums';
import {
    getMockTourists,
    getMockTouristById,
    getMockTouristByEmail,
    addMockTourist,
    updateMockTourist,
    mockTourists,
} from '../../repositories/mockData/tourists';
import { generateId } from '../../utils/generators';

export interface CreateTouristDTO {
    email: string;
    phone: string;
    password: string;
    firstName: string;
    lastName: string;
    nationality?: string;
    preferredLanguage?: string;
}

export const mockTouristRepository = {
    /**
     * Find tourist by ID
     */
    async findById(id: string): Promise<Tourist | null> {
        const tourist = getMockTouristById(id);
        if (!tourist || tourist.deletedAt) return null;
        return tourist;
    },

    /**
     * Find tourist by email
     */
    async findByEmail(email: string): Promise<Tourist | null> {
        const tourist = getMockTouristByEmail(email);
        if (!tourist || tourist.deletedAt) return null;
        return tourist;
    },

    /**
     * Create a new tourist
     */
    async create(data: CreateTouristDTO): Promise<Tourist> {
        const newTourist: Tourist = {
            id: generateId(),
            email: data.email.toLowerCase(),
            phone: data.phone,
            password: data.password,
            role: UserRole.TOURIST,
            firstName: data.firstName,
            lastName: data.lastName,
            nationality: data.nationality,
            preferredLanguage: data.preferredLanguage || 'en',
            savedPaymentMethods: [],
            wishlist: [],
            isEmailVerified: false,
            accountStatus: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        addMockTourist(newTourist);
        return newTourist;
    },

    /**
     * Update tourist
     */
    async update(id: string, data: Partial<CreateTouristDTO>): Promise<Tourist | null> {
        const tourist = getMockTouristById(id);
        if (!tourist) return null;

        const updated = updateMockTourist(id, {
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            nationality: data.nationality,
            preferredLanguage: data.preferredLanguage,
        });

        return updated || null;
    },

    /**
     * Update password
     */
    async updatePassword(id: string, hashedPassword: string): Promise<boolean> {
        const updated = updateMockTourist(id, { password: hashedPassword });
        return !!updated;
    },

    /**
     * Verify email
     */
    async verifyEmail(id: string): Promise<boolean> {
        const updated = updateMockTourist(id, {
            isEmailVerified: true,
            emailVerificationToken: undefined
        });
        return !!updated;
    },

    /**
     * Get all tourists (for admin)
     */
    async findAll(limit = 50, offset = 0): Promise<{ tourists: Tourist[]; total: number }> {
        const allTourists = getMockTourists().filter(t => !t.deletedAt);
        const total = allTourists.length;
        const tourists = allTourists.slice(offset, offset + limit);

        return { tourists, total };
    },

    /**
     * Update wishlist
     */
    async updateWishlist(id: string, tripIds: string[]): Promise<boolean> {
        const updated = updateMockTourist(id, { wishlist: tripIds });
        return !!updated;
    },

    /**
     * Add to wishlist
     */
    async addToWishlist(touristId: string, tripId: string): Promise<boolean> {
        const tourist = getMockTouristById(touristId);
        if (!tourist) return false;

        if (!tourist.wishlist.includes(tripId)) {
            const updated = updateMockTourist(touristId, {
                wishlist: [...tourist.wishlist, tripId]
            });
            return !!updated;
        }
        return true;
    },

    /**
     * Remove from wishlist
     */
    async removeFromWishlist(touristId: string, tripId: string): Promise<boolean> {
        const tourist = getMockTouristById(touristId);
        if (!tourist) return false;

        const updated = updateMockTourist(touristId, {
            wishlist: tourist.wishlist.filter(id => id !== tripId)
        });
        return !!updated;
    },

    /**
     * Suspend tourist account
     */
    async suspend(id: string, adminId: string, reason: string): Promise<Tourist | null> {
        const updated = updateMockTourist(id, {
            accountStatus: 'suspended',
            suspendedAt: new Date(),
            suspendedBy: adminId,
            suspensionReason: reason,
        });
        return updated || null;
    },

    /**
     * Reactivate tourist account
     */
    async reactivate(id: string): Promise<Tourist | null> {
        const updated = updateMockTourist(id, {
            accountStatus: 'active',
            suspendedAt: undefined,
            suspendedBy: undefined,
            suspensionReason: undefined,
        });
        return updated || null;
    },

    /**
     * Soft delete tourist
     */
    async softDelete(id: string, adminId: string, reason: string): Promise<boolean> {
        const updated = updateMockTourist(id, {
            accountStatus: 'deleted',
            deletedAt: new Date(),
            deletedBy: adminId,
            deletionReason: reason,
        });
        return !!updated;
    },
};

export default mockTouristRepository;
