import { Tourist } from '../../models/Tourist';
import { UserRole } from '../../types/enums';

/**
 * Sample tourists data - this is mutable for service operations
 */
export let mockTourists: Tourist[] = [
  {
    id: 'tourist-001',
    email: 'john.smith@example.com',
    phone: '+14155551234',
    password: 'hashed_Password123_1699999999999',
    role: UserRole.TOURIST,
    firstName: 'John',
    lastName: 'Smith',
    nationality: 'USA',
    passportNumber: 'US12345678',
    preferredLanguage: 'English',
    savedPaymentMethods: [],
    wishlist: ['trip-001', 'trip-003'],
    isEmailVerified: true,
    createdAt: new Date('2023-06-15'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'tourist-002',
    email: 'marie.dupont@example.com',
    phone: '+33612345678',
    password: 'hashed_Password456_1699999999999',
    role: UserRole.TOURIST,
    firstName: 'Marie',
    lastName: 'Dupont',
    nationality: 'France',
    preferredLanguage: 'French',
    savedPaymentMethods: [],
    wishlist: ['trip-001', 'trip-006'],
    isEmailVerified: true,
    createdAt: new Date('2023-08-20'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'tourist-003',
    email: 'ahmed.ali@example.com',
    phone: '+966551234567',
    password: 'hashed_Password789_1699999999999',
    role: UserRole.TOURIST,
    firstName: 'Ahmed',
    lastName: 'Ali',
    nationality: 'Saudi Arabia',
    preferredLanguage: 'Arabic',
    savedPaymentMethods: [],
    wishlist: ['trip-005', 'trip-007'],
    isEmailVerified: true,
    createdAt: new Date('2023-04-10'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'tourist-004',
    email: 'yuki.tanaka@example.com',
    phone: '+81901234567',
    password: 'hashed_PasswordABC_1699999999999',
    role: UserRole.TOURIST,
    firstName: 'Yuki',
    lastName: 'Tanaka',
    nationality: 'Japan',
    preferredLanguage: 'Japanese',
    savedPaymentMethods: [],
    wishlist: ['trip-010', 'trip-006'],
    isEmailVerified: false,
    emailVerificationToken: 'verification_token_123',
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-05'),
  },
];

/**
 * Get all mock tourists
 */
export function getMockTourists(): Tourist[] {
  return [...mockTourists];
}

/**
 * Get a tourist by ID
 */
export function getMockTouristById(id: string): Tourist | undefined {
  return mockTourists.find((tourist) => tourist.id === id);
}

/**
 * Get a tourist by email
 */
export function getMockTouristByEmail(email: string): Tourist | undefined {
  return mockTourists.find(
    (tourist) => tourist.email.toLowerCase() === email.toLowerCase()
  );
}

/**
 * Add a new tourist
 */
export function addMockTourist(tourist: Tourist): void {
  mockTourists.push(tourist);
}

/**
 * Update a tourist
 */
export function updateMockTourist(id: string, updates: Partial<Tourist>): Tourist | undefined {
  const index = mockTourists.findIndex((t) => t.id === id);
  if (index === -1) return undefined;
  mockTourists[index] = { ...mockTourists[index], ...updates, updatedAt: new Date() };
  return mockTourists[index];
}

/**
 * Delete a tourist
 */
export function deleteMockTourist(id: string): boolean {
  const index = mockTourists.findIndex((t) => t.id === id);
  if (index === -1) return false;
  mockTourists.splice(index, 1);
  return true;
}

/**
 * Reset mock tourists (for testing)
 */
export function resetMockTourists(): void {
  mockTourists = [
    {
      id: 'tourist-001',
      email: 'john.smith@example.com',
      phone: '+14155551234',
      password: 'hashed_Password123_1699999999999',
      role: UserRole.TOURIST,
      firstName: 'John',
      lastName: 'Smith',
      nationality: 'USA',
      passportNumber: 'US12345678',
      preferredLanguage: 'English',
      savedPaymentMethods: [],
      wishlist: ['trip-001', 'trip-003'],
      isEmailVerified: true,
      createdAt: new Date('2023-06-15'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'tourist-002',
      email: 'marie.dupont@example.com',
      phone: '+33612345678',
      password: 'hashed_Password456_1699999999999',
      role: UserRole.TOURIST,
      firstName: 'Marie',
      lastName: 'Dupont',
      nationality: 'France',
      preferredLanguage: 'French',
      savedPaymentMethods: [],
      wishlist: ['trip-001', 'trip-006'],
      isEmailVerified: true,
      createdAt: new Date('2023-08-20'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'tourist-003',
      email: 'ahmed.ali@example.com',
      phone: '+966551234567',
      password: 'hashed_Password789_1699999999999',
      role: UserRole.TOURIST,
      firstName: 'Ahmed',
      lastName: 'Ali',
      nationality: 'Saudi Arabia',
      preferredLanguage: 'Arabic',
      savedPaymentMethods: [],
      wishlist: ['trip-005', 'trip-007'],
      isEmailVerified: true,
      createdAt: new Date('2023-04-10'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'tourist-004',
      email: 'yuki.tanaka@example.com',
      phone: '+81901234567',
      password: 'hashed_PasswordABC_1699999999999',
      role: UserRole.TOURIST,
      firstName: 'Yuki',
      lastName: 'Tanaka',
      nationality: 'Japan',
      preferredLanguage: 'Japanese',
      savedPaymentMethods: [],
      wishlist: ['trip-010', 'trip-006'],
      isEmailVerified: false,
      emailVerificationToken: 'verification_token_123',
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-05'),
    },
  ];
}
