import { Guide, AvailableHours } from '../../models/Guide';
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
 * Sample guides data
 */
export const mockGuides: Guide[] = [
  {
    id: 'guide-001',
    email: 'ahmed.almutairi@example.com',
    phone: '+966501234567',
    password: 'hashed_password_1',
    role: UserRole.GUIDE,
    firstName: 'Ahmed',
    lastName: 'Al-Mutairi',
    bio: 'Experienced guide with 10 years of expertise in historical and cultural tours across Saudi Arabia. Specialized in AlUla and Diriyah heritage sites.',
    languages: ['Arabic', 'English', 'French'],
    specialties: ['Historical Tours', 'Cultural Experiences', 'Photography Tours'],
    hourlyRate: 250,
    rating: 4.8,
    profileImage: 'https://example.com/guides/ahmed.jpg',
    isVerified: true,
    iban: 'SA0380000000608010167519',
    availableHours: defaultAvailableHours,
    completedTours: 320,
    reviewCount: 156,
    createdAt: new Date('2020-01-15'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'guide-002',
    email: 'fatima.hassan@example.com',
    phone: '+966502345678',
    password: 'hashed_password_2',
    role: UserRole.GUIDE,
    firstName: 'Fatima',
    lastName: 'Hassan',
    bio: 'Passionate about sharing Saudi cuisine and local food culture. I offer immersive food tours in Jeddah and Riyadh, taking you to hidden gems and family-run restaurants.',
    languages: ['Arabic', 'English'],
    specialties: ['Food Tours', 'City Tours', 'Cultural Experiences'],
    hourlyRate: 200,
    rating: 4.9,
    profileImage: 'https://example.com/guides/fatima.jpg',
    isVerified: true,
    iban: 'SA0380000000608010167520',
    availableHours: defaultAvailableHours,
    completedTours: 245,
    reviewCount: 198,
    createdAt: new Date('2019-06-20'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'guide-003',
    email: 'khalid.abdullah@example.com',
    phone: '+966503456789',
    password: 'hashed_password_3',
    role: UserRole.GUIDE,
    firstName: 'Khalid',
    lastName: 'Abdullah',
    bio: 'Adventure specialist with expertise in desert safaris, hiking, and outdoor activities. Certified desert survival instructor with deep knowledge of the Empty Quarter.',
    languages: ['Arabic', 'English', 'German'],
    specialties: ['Adventure Trips', 'Desert Safari', 'Hiking'],
    hourlyRate: 300,
    rating: 4.7,
    profileImage: 'https://example.com/guides/khalid.jpg',
    isVerified: true,
    iban: 'SA0380000000608010167521',
    availableHours: defaultAvailableHours,
    completedTours: 180,
    reviewCount: 92,
    createdAt: new Date('2021-03-10'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'guide-004',
    email: 'sarah.alkhalil@example.com',
    phone: '+966504567890',
    password: 'hashed_password_4',
    role: UserRole.GUIDE,
    firstName: 'Sarah',
    lastName: 'Al-Khalil',
    bio: 'Family tour specialist with a focus on creating memorable experiences for all ages. Expert in educational tours and kid-friendly activities.',
    languages: ['Arabic', 'English', 'Spanish'],
    specialties: ['Family Tours', 'City Tours', 'Cultural Experiences'],
    hourlyRate: 180,
    rating: 4.9,
    profileImage: 'https://example.com/guides/sarah.jpg',
    isVerified: true,
    iban: 'SA0380000000608010167522',
    availableHours: defaultAvailableHours,
    completedTours: 290,
    reviewCount: 175,
    createdAt: new Date('2020-08-05'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'guide-005',
    email: 'omar.farhan@example.com',
    phone: '+966505678901',
    password: 'hashed_password_5',
    role: UserRole.GUIDE,
    firstName: 'Omar',
    lastName: 'Farhan',
    bio: 'Luxury travel expert specializing in premium experiences. From private helicopter tours to exclusive access to historical sites.',
    languages: ['Arabic', 'English', 'Chinese', 'Japanese'],
    specialties: ['Luxury Travel', 'Photography Tours', 'Historical Tours'],
    hourlyRate: 500,
    rating: 4.6,
    profileImage: 'https://example.com/guides/omar.jpg',
    isVerified: true,
    iban: 'SA0380000000608010167523',
    availableHours: defaultAvailableHours,
    completedTours: 95,
    reviewCount: 48,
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
