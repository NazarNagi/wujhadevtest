/**
 * Mock Admin Repository - In-memory implementation
 * Uses mock data stores for development and testing
 */

import { Admin } from '../../models/Admin';
import {
    getMockAdmins,
    getMockAdminById,
    getMockAdminByEmail,
    addMockAdmin,
    updateMockAdmin,
} from '../../repositories/mockData/admins';
import { generateId } from '../../utils/generators';

export interface CreateAdminDTO {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
}

export const mockAdminRepository = {
    /**
     * Find admin by ID
     */
    async findById(id: string): Promise<Admin | null> {
        const admin = getMockAdminById(id);
        if (!admin || !admin.isActive) return null;
        return admin;
    },

    /**
     * Find admin by email
     */
    async findByEmail(email: string): Promise<Admin | null> {
        const admin = getMockAdminByEmail(email);
        if (!admin) return null;
        return admin;
    },

    /**
     * Create a new admin
     */
    async create(data: CreateAdminDTO): Promise<Admin> {
        const newAdmin: Admin = {
            id: generateId(),
            email: data.email.toLowerCase(),
            passwordHash: data.passwordHash,
            firstName: data.firstName,
            lastName: data.lastName,
            role: 'super_admin',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        addMockAdmin(newAdmin);
        return newAdmin;
    },

    /**
     * Update admin
     */
    async update(id: string, data: Partial<Admin>): Promise<Admin | null> {
        const admin = getMockAdminById(id);
        if (!admin) return null;

        const updated = updateMockAdmin(id, data);
        return updated || null;
    },

    /**
     * Update last login time
     */
    async updateLastLogin(id: string): Promise<boolean> {
        const updated = updateMockAdmin(id, { lastLoginAt: new Date() });
        return !!updated;
    },

    /**
     * Get all admins
     */
    async findAll(): Promise<Admin[]> {
        return getMockAdmins().filter(a => a.isActive);
    },

    /**
     * Deactivate admin
     */
    async deactivate(id: string): Promise<boolean> {
        const updated = updateMockAdmin(id, { isActive: false });
        return !!updated;
    },
};

export default mockAdminRepository;
