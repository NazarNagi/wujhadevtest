import { Guide, AvailableHours, VerificationStatus } from '../../models/Guide';
import { UserRole } from '../../types/enums';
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

/**
 * Bcrypt hash for password "Test1234!" (10 salt rounds)
 * Generated using: bcrypt.hashSync('Test1234!', 10)
 * Verified: bcrypt.compareSync('Test1234!', hash) === true
 */
const TEST_PASSWORD_HASH = '$2b$10$pPYx1qaI/eOr6xTzMX0Uge6oDXNC644Extkd8ai5SI9jzzszEvBEm';

/**
 * Sample guides data - mutable for service operations
 * 
 * TEST CREDENTIALS:
 * - Verified Guide: guide@test.com / Test1234!
 * - Pending Guide: pending.guide@test.com / Test1234!
 */
export let mockGuides: Guide[] = [
  // Test guide with known credentials for development/testing (VERIFIED)
  {
    id: 'guide-test',
    email: 'guide@test.com',
    phone: '+966500000002',
    password: TEST_PASSWORD_HASH,
    role: UserRole.GUIDE,
    firstName: 'Test',
    lastName: 'Guide',
    bio: 'This is a test guide account for development and testing purposes. Experienced in cultural and historical tours across Saudi Arabia with a passion for sharing local traditions.',
    languages: ['Arabic', 'English'],
    specialties: ['Historical Tours', 'Cultural Experiences'],
    hourlyRate: 200,
    rating: 4.5,
    profileImage: 'https://example.com/guides/test-guide.jpg',
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDocuments: ['https://example.com/docs/test-id.pdf'],
    availableHours: defaultAvailableHours,
    completedTours: 50,
    reviewCount: 25,
    isEmailVerified: true,
    accountStatus: 'active',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  // Pending guide for admin approval testing
  {
    id: 'guide-pending',
    email: 'pending.guide@test.com',
    phone: '+966500000003',
    password: TEST_PASSWORD_HASH,
    role: UserRole.GUIDE,
    firstName: 'Pending',
    lastName: 'Guide',
    bio: 'This is a pending guide account awaiting admin approval. I am passionate about sharing the beauty of Saudi Arabia with tourists from around the world.',
    languages: ['Arabic', 'English'],
    specialties: ['Adventure Trips', 'Nature Tours'],
    hourlyRate: 180,
    rating: 0,
    isVerified: false,
    verificationStatus: VerificationStatus.PENDING,
    verificationDocuments: ['https://example.com/docs/pending-id.pdf'],
    verificationSubmittedAt: new Date('2024-01-15'),
    availableHours: defaultAvailableHours,
    completedTours: 0,
    reviewCount: 0,
    isEmailVerified: true,
    accountStatus: 'active',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'guide-001',
    email: 'ahmed.almutairi@example.com',
    phone: '+966501234567',
    password: TEST_PASSWORD_HASH,
    role: UserRole.GUIDE,
    firstName: 'Ahmed',
    lastName: 'Al-Mutairi',
    bio: 'Experienced guide with 10 years of expertise in historical and cultural tours across Saudi Arabia. Specialized in AlUla and Diriyah heritage sites.',
    languages: ['Arabic', 'English', 'French'],
    specialties: ['Historical Tours', 'Cultural Experiences', 'Photography Tours'],
    hourlyRate: 250,
    rating: 4.8,
    profileImage: 'https://example.com/guides/ahmed.jpg',
    coverImage: 'https://example.com/guides/ahmed-cover.jpg',
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDocuments: ['https://example.com/docs/ahmed-id.pdf', 'https://example.com/docs/ahmed-cert.pdf'],
    iban: 'SA0380000000608010167519',
    availableHours: defaultAvailableHours,
    completedTours: 320,
    reviewCount: 156,
    socialLinks: {
      instagram: 'ahmed_tours',
      twitter: 'ahmedtours',
    },
    isEmailVerified: true,
    accountStatus: 'active',
    createdAt: new Date('2020-01-15'),
    updatedAt: new Date('2024-01-01'),
  },

  {
    id: 'guide-002',
    email: 'fatima.hassan@example.com',
    phone: '+966502345678',
    password: 'hashed_Password456_1699999999999',
    role: UserRole.GUIDE,
    firstName: 'Fatima',
    lastName: 'Hassan',
    bio: 'Passionate about sharing Saudi cuisine and local food culture. I offer immersive food tours in Jeddah and Riyadh, taking you to hidden gems and family-run restaurants.',
    languages: ['Arabic', 'English'],
    specialties: ['Food Tours', 'City Tours', 'Cultural Experiences'],
    hourlyRate: 200,
    rating: 4.9,
    profileImage: 'https://example.com/guides/fatima.jpg',
    coverImage: 'https://example.com/guides/fatima-cover.jpg',
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDocuments: ['https://example.com/docs/fatima-id.pdf'],
    iban: 'SA0380000000608010167520',
    availableHours: defaultAvailableHours,
    completedTours: 245,
    reviewCount: 198,
    socialLinks: {
      instagram: 'fatima_foodtours',
    },
    isEmailVerified: true,
    createdAt: new Date('2019-06-20'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'guide-003',
    email: 'khalid.abdullah@example.com',
    phone: '+966503456789',
    password: 'hashed_Password789_1699999999999',
    role: UserRole.GUIDE,
    firstName: 'Khalid',
    lastName: 'Abdullah',
    bio: 'Adventure specialist with expertise in desert safaris, hiking, and outdoor activities. Certified desert survival instructor with deep knowledge of the Empty Quarter.',
    languages: ['Arabic', 'English', 'German'],
    specialties: ['Adventure Trips', 'Desert Safari', 'Hiking'],
    hourlyRate: 300,
    rating: 4.7,
    profileImage: 'https://example.com/guides/khalid.jpg',
    coverImage: 'https://example.com/guides/khalid-cover.jpg',
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDocuments: ['https://example.com/docs/khalid-id.pdf', 'https://example.com/docs/khalid-survival-cert.pdf'],
    iban: 'SA0380000000608010167521',
    availableHours: defaultAvailableHours,
    completedTours: 180,
    reviewCount: 92,
    socialLinks: {
      instagram: 'khalid_desert_adventures',
      website: 'https://khalidadventures.com',
    },
    isEmailVerified: true,
    createdAt: new Date('2021-03-10'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'guide-004',
    email: 'sarah.alkhalil@example.com',
    phone: '+966504567890',
    password: 'hashed_PasswordABC_1699999999999',
    role: UserRole.GUIDE,
    firstName: 'Sarah',
    lastName: 'Al-Khalil',
    bio: 'Family tour specialist with a focus on creating memorable experiences for all ages. Expert in educational tours and kid-friendly activities.',
    languages: ['Arabic', 'English', 'Spanish'],
    specialties: ['Family Tours', 'City Tours', 'Cultural Experiences'],
    hourlyRate: 180,
    rating: 4.9,
    profileImage: 'https://example.com/guides/sarah.jpg',
    coverImage: 'https://example.com/guides/sarah-cover.jpg',
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDocuments: ['https://example.com/docs/sarah-id.pdf'],
    iban: 'SA0380000000608010167522',
    availableHours: defaultAvailableHours,
    completedTours: 290,
    reviewCount: 175,
    socialLinks: {
      instagram: 'sarah_family_tours',
      facebook: 'sarahfamilytours',
    },
    isEmailVerified: true,
    createdAt: new Date('2020-08-05'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'guide-005',
    email: 'omar.farhan@example.com',
    phone: '+966505678901',
    password: 'hashed_PasswordDEF_1699999999999',
    role: UserRole.GUIDE,
    firstName: 'Omar',
    lastName: 'Farhan',
    bio: 'Luxury travel expert specializing in premium experiences. From private helicopter tours to exclusive access to historical sites.',
    languages: ['Arabic', 'English', 'Chinese', 'Japanese'],
    specialties: ['Luxury Travel', 'Photography Tours', 'Historical Tours'],
    hourlyRate: 500,
    rating: 4.6,
    profileImage: 'https://example.com/guides/omar.jpg',
    coverImage: 'https://example.com/guides/omar-cover.jpg',
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDocuments: ['https://example.com/docs/omar-id.pdf', 'https://example.com/docs/omar-luxury-cert.pdf'],
    iban: 'SA0380000000608010167523',
    availableHours: defaultAvailableHours,
    completedTours: 95,
    reviewCount: 48,
    socialLinks: {
      instagram: 'omar_luxury_tours',
      linkedin: 'omarfarhan',
      website: 'https://omarluxurytours.com',
    },
    isEmailVerified: true,
    createdAt: new Date('2022-01-15'),
    updatedAt: new Date('2024-01-01'),
  },
];

/**
 * Get all mock guides
 */
export function getMockGuides(): Guide[] {
  return [...mockGuides];
}

/**
 * Get a guide by ID
 */
export function getMockGuideById(id: string): Guide | undefined {
  return mockGuides.find((guide) => guide.id === id);
}

/**
 * Get a guide by email
 */
export function getMockGuideByEmail(email: string): Guide | undefined {
  return mockGuides.find(
    (guide) => guide.email.toLowerCase() === email.toLowerCase()
  );
}

/**
 * Add a new guide
 */
export function addMockGuide(guide: Guide): void {
  mockGuides.push(guide);
}

/**
 * Update a guide
 */
export function updateMockGuide(id: string, updates: Partial<Guide>): Guide | undefined {
  const index = mockGuides.findIndex((g) => g.id === id);
  if (index === -1) return undefined;
  mockGuides[index] = { ...mockGuides[index], ...updates, updatedAt: new Date() };
  return mockGuides[index];
}

/**
 * Delete a guide
 */
export function deleteMockGuide(id: string): boolean {
  const index = mockGuides.findIndex((g) => g.id === id);
  if (index === -1) return false;
  mockGuides.splice(index, 1);
  return true;
}

/**
 * Reset mock guides (for testing)
 */
export function resetMockGuides(): void {
  mockGuides = [
    {
      id: 'guide-001',
      email: 'ahmed.almutairi@example.com',
      phone: '+966501234567',
      password: 'hashed_Password123_1699999999999',
      role: UserRole.GUIDE,
      firstName: 'Ahmed',
      lastName: 'Al-Mutairi',
      bio: 'Experienced guide with 10 years of expertise in historical and cultural tours across Saudi Arabia.',
      languages: ['Arabic', 'English', 'French'],
      specialties: ['Historical Tours', 'Cultural Experiences', 'Photography Tours'],
      hourlyRate: 250,
      rating: 4.8,
      profileImage: 'https://example.com/guides/ahmed.jpg',
      isVerified: true,
      verificationStatus: VerificationStatus.VERIFIED,
      iban: 'SA0380000000608010167519',
      availableHours: defaultAvailableHours,
      completedTours: 320,
      reviewCount: 156,
      isEmailVerified: true,
      createdAt: new Date('2020-01-15'),
      updatedAt: new Date('2024-01-01'),
    },
  ];
}
