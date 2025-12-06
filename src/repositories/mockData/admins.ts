import { Admin } from '../../models/Admin';

/**
 * Bcrypt hash for password "Admin1234!" (10 salt rounds)
 * Generated using: bcrypt.hashSync('Admin1234!', 10)
 * Verified: bcrypt.compareSync('Admin1234!', hash) === true
 */
const ADMIN_PASSWORD_HASH = '$2b$10$CIOFQ/YT7tDjvtkQYdErOuNhdrFncBs0oJqkJhx4GXoBnwnk4dprC';

/**
 * Pre-seeded admin accounts for development and testing
 * NOTE: This is MOCK DATA for development purposes only.
 * In production, admin accounts should be created through a secure provisioning process.
 * 
 * TEST CREDENTIALS:
 * - Email: admin@wujha.com
 * - Password: Admin1234!
 */
export let mockAdmins: Admin[] = [
  // Test admin with known credentials for development
  {
    id: 'admin-test',
    email: 'admin@wujha.com',
    passwordHash: ADMIN_PASSWORD_HASH,
    firstName: 'Test',
    lastName: 'Admin',
    role: 'super_admin',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  // Original platform admin
  {
    id: 'admin-001',
    email: 'nazarzomrawi@outlook.com',
    // Bcrypt hash (10 salt rounds) - for development/testing use only
    passwordHash: '$2b$10$RqK3nwTOP/DEsqC5v4jqk.SWheiVqsPuvv4nJ6cb01ma732NvJB.O',
    firstName: 'Platform',
    lastName: 'Admin',
    role: 'super_admin',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];


/**
 * Track admin sessions
 */
export interface AdminSessionStore {
  adminId: string;
  token: string;
  createdAt: Date;
  expiresAt: Date;
  isActive: boolean;
}

export let mockAdminSessions: AdminSessionStore[] = [];

/**
 * Track first login status for admins (for audit activation)
 */
export let adminFirstLoginStatus: Record<string, boolean> = {};

/**
 * Track if audit logging has been activated
 */
export let auditLoggingActive = false;

/**
 * Get all mock admins
 */
export function getMockAdmins(): Admin[] {
  return [...mockAdmins];
}

/**
 * Get an admin by ID
 */
export function getMockAdminById(id: string): Admin | undefined {
  return mockAdmins.find((admin) => admin.id === id);
}

/**
 * Get an admin by email
 */
export function getMockAdminByEmail(email: string): Admin | undefined {
  return mockAdmins.find(
    (admin) => admin.email.toLowerCase() === email.toLowerCase()
  );
}

/**
 * Add a new admin
 */
export function addMockAdmin(admin: Admin): void {
  mockAdmins.push(admin);
}

/**
 * Update an admin
 */
export function updateMockAdmin(id: string, updates: Partial<Admin>): Admin | undefined {
  const index = mockAdmins.findIndex((a) => a.id === id);
  if (index === -1) return undefined;
  mockAdmins[index] = { ...mockAdmins[index], ...updates, updatedAt: new Date() };
  return mockAdmins[index];
}

/**
 * Add a new admin session
 */
export function addMockAdminSession(session: AdminSessionStore): void {
  mockAdminSessions.push(session);
}

/**
 * Get admin session by token
 */
export function getMockAdminSessionByToken(token: string): AdminSessionStore | undefined {
  return mockAdminSessions.find((s) => s.token === token && s.isActive);
}

/**
 * Get admin session by admin ID
 */
export function getMockAdminSessionByAdminId(adminId: string): AdminSessionStore | undefined {
  return mockAdminSessions.find((s) => s.adminId === adminId && s.isActive);
}

/**
 * Invalidate admin session
 */
export function invalidateMockAdminSession(adminId: string): void {
  const session = mockAdminSessions.find((s) => s.adminId === adminId && s.isActive);
  if (session) {
    session.isActive = false;
  }
}

/**
 * Check if admin has logged in before
 */
export function hasAdminLoggedInBefore(adminId: string): boolean {
  return adminFirstLoginStatus[adminId] === true;
}

/**
 * Mark admin as having logged in
 */
export function markAdminFirstLogin(adminId: string): void {
  adminFirstLoginStatus[adminId] = true;
}

/**
 * Check if audit logging is active
 */
export function isAuditLoggingActive(): boolean {
  return auditLoggingActive;
}

/**
 * Activate audit logging
 */
export function activateAuditLogging(): void {
  auditLoggingActive = true;
}

/**
 * Reset mock admins (for testing)
 */
export function resetMockAdmins(): void {
  mockAdmins = [
    {
      id: 'admin-001',
      email: 'nazarzomrawi@outlook.com',
      passwordHash: '$2b$10$RqK3nwTOP/DEsqC5v4jqk.SWheiVqsPuvv4nJ6cb01ma732NvJB.O',
      firstName: 'Platform',
      lastName: 'Admin',
      role: 'super_admin',
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
  ];
  mockAdminSessions = [];
  adminFirstLoginStatus = {};
  auditLoggingActive = false;
}
