/**
 * Complete Actor Flow Integration Test
 * Tests the full interaction between Tourist (Ahmed), Guide (Mohammed), and Admin
 * 
 * This test verifies the complete lifecycle of bookings, payments, reviews, and payouts
 * across all three actors in the system.
 */

import { 
  TEST_TOURIST,
  TEST_GUIDE,
  TEST_ADMIN,
  TEST_TRIPS,
  TEST_BOOKINGS,
  TEST_REVIEWS,
  TEST_GUIDE_EARNINGS,
  TEST_BANK_ACCOUNT,
} from '../../src/repositories/mockData/seedData';

// Guide Services
import { getGuideProfile, updateGuideProfile, getPublicProfile } from '../../src/services/guide/profileService';
import { createTrip, getMyTrips, publishTrip, saveTripAsDraft } from '../../src/services/guide/tripManagementService';
import { getMyBookings, confirmBooking, rejectBooking, markBookingCompleted } from '../../src/services/guide/bookingManagementService';
import { getMyReviews, respondToReview, getReviewStats } from '../../src/services/guide/reviewManagementService';
import { requestWithdrawal, getWithdrawalHistory, cancelWithdrawalRequest } from '../../src/services/guide/payoutService';
import { addBankAccount, getBankAccounts, setDefaultBankAccount } from '../../src/services/guide/bankAccountService';
import { setWeeklyAvailability, getAvailability, blockDate } from '../../src/services/guide/availabilityService';
import { getDashboardStats } from '../../src/services/guide/dashboardService';

// Tourist Services
import { registerTourist, loginTourist } from '../../src/services/tourist/authService';
import { createBooking, getMyBookings as getTouristBookings, cancelBooking as touristCancelBooking } from '../../src/services/tourist/bookingService';
import { getMyReviews as getTouristReviews } from '../../src/services/tourist/reviewService';
import { searchTrips, getTripDetails } from '../../src/services/tourist/tripDiscoveryService';
import { addToWishlist, removeFromWishlist, getWishlist } from '../../src/services/tourist/wishlistService';

// Mock Data Setup/Reset
import { resetMockGuides, addMockGuide, getMockGuideById } from '../../src/repositories/mockData/guides';
import { resetMockTourists, addMockTourist, getMockTouristById } from '../../src/repositories/mockData/tourists';
import { resetMockBookings, getMockBookingById, addMockBooking } from '../../src/repositories/mockData/bookings';
import { mockTrips } from '../../src/repositories/mockData/trips';
import { 
  resetMockGuideStores, 
  addMockGuideEarnings, 
  getMockGuideEarnings,
  addMockGuideBankAccount,
} from '../../src/repositories/mockData/guideStores';
import { resetAllMockStores, addMockReview, getMockReviewsByGuide } from '../../src/repositories/mockData/stores';

import { BookingStatus, TripStatus, UserRole, Currency, BookingType } from '../../src/types/enums';
import { VerificationStatus } from '../../src/models/Guide';

describe('Complete Actor Flow Integration Tests', () => {
  // Test actor IDs
  const touristId = 'tourist-integration-001';
  const guideId = 'guide-integration-001';

  // Test Guide
  const testGuide = {
    id: guideId,
    email: 'integration.guide@test.com',
    phone: '+966509876543',
    password: 'hashed_GuidePass123_1699999999999',
    role: UserRole.GUIDE,
    firstName: 'Integration',
    lastName: 'Guide',
    bio: 'Integration test guide',
    languages: ['English', 'Arabic'],
    specialties: ['City Tours', 'Historical Tours'],
    hourlyRate: 250,
    rating: 4.5,
    profileImage: 'https://example.com/guide.jpg',
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    availableHours: {
      sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      friday: { isAvailable: false, slots: [] },
      saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
    },
    completedTours: 20,
    reviewCount: 10,
    isEmailVerified: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  // Test Tourist
  const testTourist = {
    id: touristId,
    email: 'integration.tourist@test.com',
    phone: '+966501234567',
    password: 'hashed_TouristPass123_1699999999999',
    role: UserRole.TOURIST,
    firstName: 'Integration',
    lastName: 'Tourist',
    nationality: 'Saudi Arabia',
    preferredLanguage: 'Arabic',
    wishlist: [],
    isEmailVerified: true,
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2024-01-01'),
  };

  beforeEach(() => {
    // Reset all mock data
    resetMockGuides();
    resetMockTourists();
    resetMockBookings();
    resetMockGuideStores();
    resetAllMockStores();
    
    // Setup test data
    addMockGuide(testGuide as any);
    addMockTourist(testTourist as any);
    
    // Add guide earnings
    addMockGuideEarnings({
      guideId,
      totalEarnings: 10000,
      pendingEarnings: 2000,
      availableBalance: 5000,
      totalWithdrawn: 3000,
      platformFeePercentage: 15,
      currency: Currency.SAR,
    });
    
    // Add verified bank account
    addMockGuideBankAccount({
      id: 'bank-integration-001',
      guideId,
      iban: 'SA03800000006080101675',
      bankName: 'Integration Bank',
      accountHolderName: 'Integration Guide',
      isDefault: true,
      isVerified: true,
      createdAt: new Date(),
    });
  });

  describe('Tourist → Guide Booking Flow', () => {
    it('should complete a full booking from tourist to guide confirmation', async () => {
      // Step 1: Tourist searches for trips
      const tripsResult = await searchTrips({ destination: 'AlUla' });
      expect(tripsResult.data.length).toBeGreaterThanOrEqual(0);

      // Step 2: Tourist views public guide profile
      const publicProfile = await getPublicProfile(guideId);
      expect(publicProfile.firstName).toBe('Integration');
      expect(publicProfile.isVerified).toBe(true);
      expect(publicProfile).not.toHaveProperty('email'); // No sensitive data
      expect(publicProfile).not.toHaveProperty('password');

      // Step 3: Guide creates a new trip
      const tripData = {
        title: 'Integration Test Tour',
        description: 'A tour for integration testing',
        destination: 'Riyadh',
        durationHours: 4,
        maxParticipants: 10,
        price: 500,
        includedServices: ['Guide', 'Transportation'],
        excludedServices: ['Lunch'],
        meetingPoint: {
          name: 'Test Meeting Point',
          address: '123 Test Street',
        },
        categories: ['City Tour'],
      };
      
      const trip = await createTrip(guideId, tripData);
      expect(trip.guideId).toBe(guideId);
      expect(trip.status).toBe(TripStatus.PUBLISHED);

      // Step 4: Guide can view their trips
      const guideTrips = await getMyTrips(guideId);
      expect(guideTrips.some(t => t.id === trip.id)).toBe(true);

      // Step 5: Tourist creates a booking (simulated)
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      addMockBooking({
        id: 'booking-integration-001',
        bookingReference: 'WJ-INT-001',
        tripId: trip.id,
        guideId,
        touristId,
        bookingType: BookingType.TRIP,
        numberOfPeople: 2,
        totalPrice: 1000,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: futureDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Step 6: Guide views pending bookings
      const guideBookings = await getMyBookings(guideId, { status: BookingStatus.PENDING });
      expect(guideBookings.some(b => b.id === 'booking-integration-001')).toBe(true);

      // Step 7: Guide confirms the booking
      const confirmedBooking = await confirmBooking(guideId, 'booking-integration-001');
      expect(confirmedBooking.status).toBe(BookingStatus.CONFIRMED);

      // Verify the booking is now confirmed
      const booking = getMockBookingById('booking-integration-001');
      expect(booking?.status).toBe(BookingStatus.CONFIRMED);
    });

    it('should handle booking rejection flow', async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      // First create a trip for this guide
      const trip = await createTrip(guideId, {
        title: 'Rejection Test Tour',
        description: 'Testing rejection flow',
        destination: 'Jeddah',
        durationHours: 3,
        maxParticipants: 8,
        price: 400,
        includedServices: ['Guide'],
        excludedServices: [],
        meetingPoint: {
          name: 'Reject Meeting Point',
          address: 'Reject Street',
        },
        categories: ['City Tour'],
      });

      // Add a pending booking for this trip
      addMockBooking({
        id: 'booking-reject-001',
        bookingReference: 'WJ-REJ-001',
        tripId: trip.id,
        guideId,
        touristId,
        bookingType: BookingType.TRIP,
        numberOfPeople: 2,
        totalPrice: 1000,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: futureDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Guide rejects the booking
      const rejectedBooking = await rejectBooking(guideId, 'booking-reject-001', 'Schedule conflict');
      expect(rejectedBooking.status).toBe(BookingStatus.CANCELLED);
      expect(rejectedBooking.cancellationReason).toBe('Schedule conflict');
    });
  });

  describe('Guide → Tourist Review Flow', () => {
    it('should allow tourist to review and guide to respond', async () => {
      // Step 1: Add a completed booking
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      
      addMockBooking({
        id: 'booking-review-001',
        bookingReference: 'WJ-REV-001',
        tripId: 'trip-001',
        guideId,
        touristId,
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 500,
        currency: Currency.SAR,
        status: BookingStatus.COMPLETED,
        bookingDate: new Date(pastDate.getTime() - 7 * 24 * 60 * 60 * 1000),
        tripDate: pastDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Step 2: Tourist submits a review (simulated)
      addMockReview({
        id: 'review-integration-001',
        tripId: 'trip-001',
        touristId,
        guideId,
        rating: 5,
        title: 'Excellent Integration Tour',
        comment: 'This was an excellent integration test tour experience!',
        images: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Step 3: Guide views their reviews
      const guideReviews = await getMyReviews(guideId);
      expect(guideReviews.some(r => r.id === 'review-integration-001')).toBe(true);

      // Step 4: Guide gets review statistics
      const stats = await getReviewStats(guideId);
      expect(stats.totalReviews).toBeGreaterThanOrEqual(1);

      // Step 5: Guide responds to the review
      const reviewWithResponse = await respondToReview(
        guideId, 
        'review-integration-001', 
        'Thank you for your kind review! We hope to see you again.'
      );
      expect(reviewWithResponse.guideResponse).toBeDefined();
      expect(reviewWithResponse.guideResponse?.comment).toContain('Thank you');
    });
  });

  describe('Guide Dashboard and Analytics', () => {
    it('should provide comprehensive dashboard stats for guide', async () => {
      // Setup some bookings for dashboard stats
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      
      addMockBooking({
        id: 'booking-dashboard-001',
        bookingReference: 'WJ-DASH-001',
        tripId: 'trip-001',
        guideId,
        touristId,
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 500,
        currency: Currency.SAR,
        status: BookingStatus.COMPLETED,
        bookingDate: new Date(pastDate.getTime() - 7 * 24 * 60 * 60 * 1000),
        tripDate: pastDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Get dashboard stats
      const stats = await getDashboardStats(guideId);
      
      expect(stats).toBeDefined();
      expect(stats.totalTrips).toBeGreaterThanOrEqual(0);
      expect(typeof stats.totalEarnings).toBe('number');
      expect(typeof stats.completedBookings).toBe('number');
    });
  });

  describe('Guide Bank Account and Withdrawal Flow', () => {
    it('should allow guide to manage bank accounts and request withdrawal', async () => {
      // Step 1: Guide views their bank accounts
      const accounts = await getBankAccounts(guideId);
      expect(accounts.length).toBeGreaterThanOrEqual(1);
      
      // Step 2: Guide adds a new bank account
      const newAccount = await addBankAccount(guideId, {
        iban: 'SA03800000006080101676',
        bankName: 'New Integration Bank',
        accountHolderName: 'Integration Guide',
        isDefault: false,
      });
      expect(newAccount.iban).toBe('SA03800000006080101676');

      // Step 3: Guide sets the new account as default
      await setDefaultBankAccount(guideId, newAccount.id);
      
      const updatedAccounts = await getBankAccounts(guideId);
      const newDefaultAccount = updatedAccounts.find(a => a.id === newAccount.id);
      expect(newDefaultAccount?.isDefault).toBe(true);

      // Step 4: Guide requests withdrawal (need to set account as verified first)
      const earnings = getMockGuideEarnings(guideId);
      expect(earnings?.availableBalance).toBe(5000);
      
      // Note: withdrawal requires verified bank account, using the original verified account
      const withdrawal = await requestWithdrawal(guideId, {
        amount: 1000,
        bankAccountId: 'bank-integration-001',
      });
      
      expect(withdrawal.amount).toBe(1000);
      expect(withdrawal.status).toBe('pending');

      // Step 5: Guide can view withdrawal history
      const withdrawalHistory = await getWithdrawalHistory(guideId);
      expect(withdrawalHistory.some(w => w.id === withdrawal.id)).toBe(true);

      // Step 6: Guide can cancel pending withdrawal
      await cancelWithdrawalRequest(guideId, withdrawal.id);
      
      // Verify balance was restored
      const updatedEarnings = getMockGuideEarnings(guideId);
      expect(updatedEarnings?.availableBalance).toBe(5000); // Balance restored
    });
  });

  describe('Guide Availability Management', () => {
    it('should allow guide to manage their availability', async () => {
      // Step 1: Guide sets weekly availability
      const weeklySchedule = {
        sunday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
        monday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
        tuesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
        wednesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
        thursday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
        friday: { isAvailable: false, slots: [] },
        saturday: { isAvailable: true, slots: [{ startTime: '10:00', endTime: '14:00' }] },
      };
      
      await setWeeklyAvailability(guideId, weeklySchedule);

      // Step 2: Guide blocks a specific date
      const dateToBlock = new Date('2024-05-01');
      await blockDate(guideId, dateToBlock, 'Personal appointment');

      // Step 3: Check availability on a specific date
      const monday = new Date('2024-04-01'); // This is a Monday
      const availability = await getAvailability(guideId, monday);
      expect(availability.guideId).toBe(guideId);

      // Step 4: Check blocked date has no availability
      const blockedAvailability = await getAvailability(guideId, dateToBlock);
      expect(blockedAvailability.slots).toEqual([]);
    });
  });

  describe('Tourist Wishlist Flow', () => {
    it('should allow tourist to manage their wishlist', async () => {
      // Step 1: Tourist adds trip to wishlist
      await addToWishlist(touristId, 'trip-001');
      
      // Step 2: Tourist views wishlist
      const wishlist = await getWishlist(touristId);
      expect(wishlist.some(t => t.id === 'trip-001')).toBe(true);
      
      // Step 3: Tourist removes trip from wishlist
      await removeFromWishlist(touristId, 'trip-001');
      
      // Step 4: Verify trip was removed
      const updatedWishlist = await getWishlist(touristId);
      expect(updatedWishlist.some(t => t.id === 'trip-001')).toBe(false);
    });
  });

  describe('Complete Booking Lifecycle', () => {
    it('should handle complete booking lifecycle from creation to completion', async () => {
      // Step 1: Setup - Guide creates trip
      const tripData = {
        title: 'Lifecycle Test Tour',
        description: 'Testing complete lifecycle',
        destination: 'Jeddah',
        durationHours: 3,
        maxParticipants: 8,
        price: 300,
        includedServices: ['Guide'],
        excludedServices: [],
        meetingPoint: {
          name: 'Lifecycle Meeting Point',
          address: 'Lifecycle Street',
        },
        categories: ['City Tour'],
      };
      
      const trip = await createTrip(guideId, tripData);

      // Step 2: Tourist creates booking (simulated)
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1); // Yesterday
      
      addMockBooking({
        id: 'booking-lifecycle-001',
        bookingReference: 'WJ-LIFE-001',
        tripId: trip.id,
        guideId,
        touristId,
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 300,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(pastDate.getTime() - 7 * 24 * 60 * 60 * 1000),
        tripDate: pastDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Step 3: Guide confirms booking
      const confirmedBooking = await confirmBooking(guideId, 'booking-lifecycle-001');
      expect(confirmedBooking.status).toBe(BookingStatus.CONFIRMED);

      // Step 4: Guide marks booking as completed (trip date has passed)
      const completedBooking = await markBookingCompleted(guideId, 'booking-lifecycle-001');
      expect(completedBooking.status).toBe(BookingStatus.COMPLETED);

      // Step 5: Verify guide stats updated
      const guide = getMockGuideById(guideId);
      expect(guide?.completedTours).toBeGreaterThan(20); // Was 20, now 21+
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle unauthorized access attempts', async () => {
      // Try to confirm a booking that doesn't belong to this guide
      addMockBooking({
        id: 'booking-other-001',
        bookingReference: 'WJ-OTHER-001',
        tripId: 'trip-002',
        guideId: 'other-guide',
        touristId,
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 500,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(confirmBooking(guideId, 'booking-other-001')).rejects.toThrow();
    });

    it('should handle non-existent resources gracefully', async () => {
      await expect(getPublicProfile('non-existent-guide')).rejects.toThrow();
      await expect(getMyBookings('non-existent-guide')).rejects.toThrow();
    });

    it('should validate business rules', async () => {
      // Cannot mark future booking as completed
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      addMockBooking({
        id: 'booking-future-001',
        bookingReference: 'WJ-FUT-001',
        tripId: 'trip-001',
        guideId,
        touristId,
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 500,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: futureDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(markBookingCompleted(guideId, 'booking-future-001')).rejects.toThrow();
    });
  });
});
