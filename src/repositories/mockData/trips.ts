import { Trip, MeetingPoint, ItineraryItem } from '../../models/Trip';
import { TripStatus, Currency } from '../../types/enums';

/**
 * Initial mock trips data for testing
 * Trip IDs match test expectations: trip-001, trip-002, etc.
 */
const initialMockTrips: Trip[] = [
  {
    id: 'trip-001',
    guideId: 'guide-001',
    title: 'Riyadh City Heritage Tour',
    description: 'Explore the rich history and culture of Riyadh, the capital of Saudi Arabia.',
    destination: 'Riyadh',
    images: ['https://images.unsplash.com/photo-1578070181910-f1e514afdd08?w=800', 'https://images.unsplash.com/photo-1591608971362-f08b2a75731a?w=800'],
    durationHours: 6,
    maxParticipants: 12,
    currentParticipants: 0,
    price: 400,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation', 'Lunch'],
    excludedServices: ['Personal expenses', 'Travel insurance'],
    meetingPoint: {
      name: 'Kingdom Centre Tower',
      address: 'King Fahd Road, Riyadh',
      latitude: 24.7136,
      longitude: 46.6753,
      instructions: 'Meet at lobby',
    },
    itinerary: [
      { order: 1, time: '09:00', title: 'Welcome', description: 'Meet at Kingdom Centre', duration: 30, location: 'Kingdom Centre' },
      { order: 2, time: '09:30', title: 'Historical Tour', description: 'Visit Diriyah and historical sites', duration: 240, location: 'Diriyah' },
    ],
    startDates: [new Date('2025-03-01'), new Date('2025-03-15'), new Date('2025-04-01')],
    status: TripStatus.PUBLISHED,
    rating: 4.8,
    reviewCount: 25,
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Historical', 'City Tour'],
    languages: ['Arabic', 'English'],
  },
  {
    id: 'trip-002',
    guideId: 'guide-001',
    title: 'AlUla Ancient Heritage Experience',
    description: 'Discover AlUla, home to Saudi Arabia\'s first UNESCO World Heritage Site - Hegra.',
    destination: 'AlUla',
    images: ['https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=800', 'https://images.unsplash.com/photo-1609137144133-90d71a7f4c3e?w=800'],
    durationHours: 8,
    maxParticipants: 15,
    currentParticipants: 0,
    price: 450,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation', 'Entrance fees', 'Lunch'],
    excludedServices: ['Personal expenses'],
    meetingPoint: {
      name: 'AlUla Visitor Center',
      address: 'AlUla Heritage Road, AlUla',
      latitude: 26.6196,
      longitude: 37.9233,
      instructions: 'Meet at the main entrance',
    },
    itinerary: [
      { order: 1, time: '08:00', title: 'Welcome', description: 'Meet at visitor center', duration: 30, location: 'Visitor Center' },
      { order: 2, time: '08:30', title: 'Hegra Tour', description: 'Explore ancient tombs', duration: 180, location: 'Hegra' },
    ],
    startDates: [new Date('2025-03-01'), new Date('2025-03-20'), new Date('2025-04-15')],
    status: TripStatus.PUBLISHED,
    rating: 4.9,
    reviewCount: 42,
    createdAt: new Date('2023-02-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Historical', 'Cultural', 'UNESCO'],
    languages: ['Arabic', 'English', 'French'],
  },
  {
    id: 'trip-003',
    guideId: 'guide-001',
    title: 'Historic Jeddah Walking Tour',
    description: 'Discover the historic Al-Balad district of Jeddah with traditional architecture.',
    destination: 'Jeddah',
    images: ['https://images.unsplash.com/photo-1549144511-f099e773c147?w=800'],
    durationHours: 4,
    maxParticipants: 10,
    currentParticipants: 0,
    price: 300,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Refreshments'],
    excludedServices: ['Transportation', 'Lunch'],
    meetingPoint: {
      name: 'Al-Balad Gate',
      address: 'Al-Balad, Jeddah',
      latitude: 21.4858,
      longitude: 39.1925,
      instructions: 'Meet at Bab Makkah',
    },
    itinerary: [
      { order: 1, time: '17:00', title: 'Welcome', description: 'Introduction to Al-Balad', duration: 15, location: 'Al-Balad' },
      { order: 2, time: '17:15', title: 'Walking Tour', description: 'Explore historic streets', duration: 180, location: 'Al-Balad' },
    ],
    startDates: [new Date('2025-02-20'), new Date('2025-03-10'), new Date('2025-03-25')],
    status: TripStatus.PUBLISHED,
    rating: 4.7,
    reviewCount: 18,
    createdAt: new Date('2023-03-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Historical', 'Walking Tour'],
    languages: ['Arabic', 'English'],
  },
  {
    id: 'trip-004',
    guideId: 'guide-002',
    title: 'Riyadh Modern Architecture Tour',
    description: 'Experience the stunning modern architecture of Riyadh skyline.',
    destination: 'Riyadh',
    images: ['https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800'],
    durationHours: 5,
    maxParticipants: 8,
    currentParticipants: 0,
    price: 350,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation'],
    excludedServices: ['Meals', 'Personal expenses'],
    meetingPoint: {
      name: 'Al Faisaliyah Tower',
      address: 'King Fahd Road, Riyadh',
      latitude: 24.6901,
      longitude: 46.6855,
      instructions: 'Meet at main entrance',
    },
    itinerary: [
      { order: 1, time: '14:00', title: 'Welcome', description: 'Introduction at Al Faisaliyah', duration: 30, location: 'Al Faisaliyah' },
    ],
    startDates: [new Date('2025-02-28'), new Date('2025-03-12')],
    status: TripStatus.PUBLISHED,
    rating: 4.5,
    reviewCount: 12,
    createdAt: new Date('2023-04-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Architecture', 'City Tour'],
    languages: ['English'],
  },
  {
    id: 'trip-005',
    guideId: 'guide-001',
    title: 'Desert Safari Adventure',
    description: 'Experience the thrill of Saudi Arabian desert with dune bashing and camping.',
    destination: 'Riyadh',
    images: ['https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=800', 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800'],
    durationHours: 10,
    durationDays: 1,
    maxParticipants: 20,
    currentParticipants: 0,
    price: 600,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation', '4x4 vehicle', 'Dinner', 'Entertainment'],
    excludedServices: ['Personal expenses'],
    meetingPoint: {
      name: 'Riyadh Safari Center',
      address: 'Edge of city, Riyadh',
      latitude: 24.8,
      longitude: 46.9,
      instructions: 'Meet at parking area',
    },
    itinerary: [
      { order: 1, time: '15:00', title: 'Departure', description: 'Leave for desert', duration: 60, location: 'Riyadh' },
      { order: 2, time: '16:00', title: 'Dune Bashing', description: 'Thrilling dune ride', duration: 90, location: 'Desert' },
    ],
    startDates: [new Date('2025-03-05'), new Date('2025-03-19'), new Date('2025-04-02')],
    status: TripStatus.PUBLISHED,
    rating: 4.9,
    reviewCount: 55,
    createdAt: new Date('2023-05-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Adventure', 'Desert'],
    languages: ['Arabic', 'English'],
  },
  {
    id: 'trip-006',
    guideId: 'guide-002',
    title: 'Jeddah Coastal Experience',
    description: 'Enjoy the beautiful Red Sea coast and Jeddah Corniche.',
    destination: 'Jeddah',
    images: ['https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800'],
    durationHours: 6,
    maxParticipants: 15,
    currentParticipants: 0,
    price: 350,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation', 'Snacks'],
    excludedServices: ['Lunch', 'Water activities'],
    meetingPoint: {
      name: 'Jeddah Corniche',
      address: 'Corniche Road, Jeddah',
      latitude: 21.5,
      longitude: 39.15,
      instructions: 'Meet at main sculpture',
    },
    itinerary: [
      { order: 1, time: '16:00', title: 'Welcome', description: 'Introduction at Corniche', duration: 30, location: 'Corniche' },
    ],
    startDates: [new Date('2025-02-22'), new Date('2025-03-08')],
    status: TripStatus.PUBLISHED,
    rating: 4.6,
    reviewCount: 20,
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Coastal', 'Relaxation'],
    languages: ['Arabic', 'English'],
  },
  {
    id: 'trip-007',
    guideId: 'guide-001',
    title: 'AlUla Stargazing Night',
    description: 'Experience the magical night sky of AlUla with professional astronomy guide.',
    destination: 'AlUla',
    images: ['https://images.unsplash.com/photo-1464802686167-b939a6910659?w=800'],
    durationHours: 4,
    maxParticipants: 12,
    currentParticipants: 0,
    price: 500,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Telescope access', 'Hot beverages', 'Blankets'],
    excludedServices: ['Transportation', 'Dinner'],
    meetingPoint: {
      name: 'AlUla Observation Point',
      address: 'AlUla Desert Area',
      latitude: 26.65,
      longitude: 37.92,
      instructions: 'Meet at observation deck',
    },
    itinerary: [
      { order: 1, time: '20:00', title: 'Welcome', description: 'Introduction to night sky', duration: 30, location: 'Observation Point' },
      { order: 2, time: '20:30', title: 'Stargazing', description: 'Guided stargazing session', duration: 180, location: 'Observation Point' },
    ],
    startDates: [new Date('2025-03-10'), new Date('2025-03-24'), new Date('2025-04-07')],
    status: TripStatus.PUBLISHED,
    rating: 4.95,
    reviewCount: 30,
    createdAt: new Date('2023-07-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Nature', 'Night Tour', 'Astronomy'],
    languages: ['Arabic', 'English'],
  },
  {
    id: 'trip-008',
    guideId: 'guide-003',
    title: 'Riyadh Food Tour',
    description: 'Taste the authentic Saudi cuisine with a local food expert.',
    destination: 'Riyadh',
    images: ['https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800'],
    durationHours: 4,
    maxParticipants: 8,
    currentParticipants: 0,
    price: 250,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Food tastings at 5 locations'],
    excludedServices: ['Transportation', 'Drinks'],
    meetingPoint: {
      name: 'Tahlia Street',
      address: 'Tahlia Street, Riyadh',
      latitude: 24.71,
      longitude: 46.68,
      instructions: 'Meet at main entrance of first restaurant',
    },
    itinerary: [
      { order: 1, time: '18:00', title: 'Welcome', description: 'Introduction to Saudi cuisine', duration: 15, location: 'Tahlia Street' },
    ],
    startDates: [new Date('2025-02-25'), new Date('2025-03-15')],
    status: TripStatus.PUBLISHED,
    rating: 4.7,
    reviewCount: 15,
    createdAt: new Date('2023-08-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Food', 'Cultural'],
    languages: ['Arabic', 'English'],
  },
  {
    id: 'trip-009',
    guideId: 'guide-002',
    title: 'AlUla Rock Art Discovery',
    description: 'Discover ancient rock art and petroglyphs in the AlUla region.',
    destination: 'AlUla',
    images: ['https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800'],
    durationHours: 6,
    maxParticipants: 10,
    currentParticipants: 0,
    price: 550,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation', 'Entrance fees'],
    excludedServices: ['Lunch', 'Personal expenses'],
    meetingPoint: {
      name: 'AlUla Archaeological Center',
      address: 'AlUla Old Town',
      latitude: 26.62,
      longitude: 37.93,
      instructions: 'Meet at information desk',
    },
    itinerary: [
      { order: 1, time: '07:00', title: 'Early Start', description: 'Meet at center', duration: 30, location: 'Archaeological Center' },
    ],
    startDates: [new Date('2025-03-02'), new Date('2025-03-16')],
    status: TripStatus.PUBLISHED,
    rating: 4.8,
    reviewCount: 22,
    createdAt: new Date('2023-09-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Historical', 'Archaeological'],
    languages: ['Arabic', 'English', 'French'],
  },
  {
    id: 'trip-010',
    guideId: 'guide-001',
    title: 'Jeddah Art and Culture Tour',
    description: 'Explore Jeddah\'s vibrant art scene and cultural landmarks.',
    destination: 'Jeddah',
    images: ['https://images.unsplash.com/photo-1578070181910-f1e514afdd08?w=800'],
    durationHours: 5,
    maxParticipants: 12,
    currentParticipants: 0,
    price: 280,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Museum entries'],
    excludedServices: ['Transportation', 'Meals'],
    meetingPoint: {
      name: 'Jeddah Sculpture Museum',
      address: 'Corniche, Jeddah',
      latitude: 21.52,
      longitude: 39.17,
      instructions: 'Meet at main entrance',
    },
    itinerary: [
      { order: 1, time: '10:00', title: 'Welcome', description: 'Introduction to Jeddah art', duration: 30, location: 'Sculpture Museum' },
    ],
    startDates: [new Date('2025-02-26'), new Date('2025-03-11'), new Date('2025-03-26')],
    status: TripStatus.PUBLISHED,
    rating: 4.6,
    reviewCount: 17,
    createdAt: new Date('2023-10-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Art', 'Cultural'],
    languages: ['Arabic', 'English'],
  },
];

/**
 * Mutable mock trips array - initialized with sample data
 */
export let mockTrips: Trip[] = [...initialMockTrips];

/**
 * Get all mock trips
 */
export function getMockTrips(): Trip[] {
  return mockTrips;
}

/**
 * Get trip by ID
 */
export function getMockTripById(id: string): Trip | undefined {
  return mockTrips.find((trip) => trip.id === id);
}

/**
 * Get trips by guide ID
 */
export function getMockTripsByGuide(guideId: string): Trip[] {
  return mockTrips.filter((trip) => trip.guideId === guideId);
}

/**
 * Get trips by destination
 */
export function getMockTripsByDestination(destination: string): Trip[] {
  return mockTrips.filter(
    (trip) => trip.destination.toLowerCase() === destination.toLowerCase()
  );
}

/**
 * Add a new trip
 */
export function addMockTrip(trip: Trip): void {
  mockTrips.push(trip);
}

/**
 * Update a trip
 */
export function updateMockTrip(id: string, updates: Partial<Trip>): Trip | null {
  const index = mockTrips.findIndex((trip) => trip.id === id);
  if (index === -1) return null;
  mockTrips[index] = { ...mockTrips[index], ...updates };
  return mockTrips[index];
}

/**
 * Delete a trip
 */
export function deleteMockTrip(id: string): boolean {
  const index = mockTrips.findIndex((trip) => trip.id === id);
  if (index === -1) return false;
  mockTrips.splice(index, 1);
  return true;
}

/**
 * Reset trips to initial sample data (for testing)
 */
export function resetMockTrips(): void {
  mockTrips = [...initialMockTrips];
}

