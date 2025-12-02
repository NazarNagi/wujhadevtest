/**
 * Tests for Guide Availability Service
 */

import {
  setWeeklyAvailability,
  updateDayAvailability,
  blockDate,
  unblockDate,
  getBlockedDates,
  setCustomAvailability,
  getAvailability,
  getAvailabilityForMonth,
  AvailabilityError,
} from '../../../src/services/guide/availabilityService';
import { resetMockGuides, addMockGuide, getMockGuideById } from '../../../src/repositories/mockData/guides';
import {
  resetMockAvailabilitySchedules,
  addMockAvailabilitySchedule,
  getMockAvailabilitySchedule,
} from '../../../src/repositories/mockData/guideStores';
import { resetMockBookings, addMockCustomGuideBooking } from '../../../src/repositories/mockData/bookings';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole, BookingStatus, Currency } from '../../../src/types/enums';
import { WeeklySchedule } from '../../../src/models/AvailabilitySchedule';

describe('Guide Availability Service', () => {
  const testGuideId = 'guide-avail-001';

  const testGuide = {
    id: testGuideId,
    email: 'avail.guide@test.com',
    phone: '+966501234567',
    password: 'hashed_password',
    role: UserRole.GUIDE,
    firstName: 'Avail',
    lastName: 'Guide',
    bio: 'Test guide for availability',
    languages: ['English', 'Arabic'],
    specialties: ['City Tours'],
    hourlyRate: 200,
    rating: 4.5,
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
    completedTours: 50,
    reviewCount: 25,
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const defaultWeeklySchedule: WeeklySchedule = {
    sunday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
    monday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
    tuesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
    wednesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
    thursday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '17:00' }] },
    friday: { isAvailable: false, slots: [] },
    saturday: { isAvailable: true, slots: [{ startTime: '10:00', endTime: '14:00' }] },
  };

  beforeEach(() => {
    resetMockGuides();
    resetMockAvailabilitySchedules();
    resetMockBookings();
    addMockGuide(testGuide as any);
  });

  describe('setWeeklyAvailability', () => {
    it('should set weekly availability for a guide', async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);

      const schedule = getMockAvailabilitySchedule(testGuideId);
      expect(schedule).toBeDefined();
      expect(schedule?.weeklySchedule.monday?.isAvailable).toBe(true);
      expect(schedule?.weeklySchedule.friday?.isAvailable).toBe(false);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(setWeeklyAvailability('non-existent', defaultWeeklySchedule)).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should create new schedule if none exists', async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);

      const schedule = getMockAvailabilitySchedule(testGuideId);
      expect(schedule).toBeDefined();
      expect(schedule?.blockedDates).toHaveLength(0);
    });

    it('should update existing schedule', async () => {
      // First, set initial schedule
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);

      // Then update it
      const updatedSchedule: WeeklySchedule = {
        ...defaultWeeklySchedule,
        saturday: { isAvailable: false, slots: [] },
      };
      await setWeeklyAvailability(testGuideId, updatedSchedule);

      const schedule = getMockAvailabilitySchedule(testGuideId);
      expect(schedule?.weeklySchedule.saturday?.isAvailable).toBe(false);
    });
  });

  describe('updateDayAvailability', () => {
    beforeEach(async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);
    });

    it('should update availability for a specific day', async () => {
      const newSlots = [{ startTime: '10:00', endTime: '15:00' }];
      await updateDayAvailability(testGuideId, 'monday', newSlots);

      const schedule = getMockAvailabilitySchedule(testGuideId);
      expect(schedule?.weeklySchedule.monday?.slots).toEqual(newSlots);
    });

    it('should throw error for invalid day', async () => {
      await expect(
        updateDayAvailability(testGuideId, 'invalidday', [])
      ).rejects.toThrow(AvailabilityError);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        updateDayAvailability('non-existent', 'monday', [])
      ).rejects.toThrow(AvailabilityError);
    });

    it('should throw error when schedule does not exist', async () => {
      resetMockAvailabilitySchedules();
      await expect(
        updateDayAvailability(testGuideId, 'monday', [])
      ).rejects.toThrow(AvailabilityError);
    });

    it('should set day as unavailable when empty slots', async () => {
      await updateDayAvailability(testGuideId, 'tuesday', []);

      const schedule = getMockAvailabilitySchedule(testGuideId);
      expect(schedule?.weeklySchedule.tuesday?.isAvailable).toBe(false);
    });
  });

  describe('blockDate', () => {
    beforeEach(async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);
    });

    it('should block a specific date', async () => {
      const dateToBlock = new Date('2024-04-01');
      await blockDate(testGuideId, dateToBlock, 'Personal day');

      const blockedDates = await getBlockedDates(testGuideId);
      expect(blockedDates.length).toBe(1);
      expect(blockedDates[0].reason).toBe('Personal day');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(blockDate('non-existent', new Date(), 'reason')).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should throw error when date is already blocked', async () => {
      const dateToBlock = new Date('2024-04-01');
      await blockDate(testGuideId, dateToBlock, 'First block');

      await expect(blockDate(testGuideId, dateToBlock, 'Second block')).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should throw error when schedule does not exist', async () => {
      resetMockAvailabilitySchedules();
      await expect(blockDate(testGuideId, new Date(), 'reason')).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should throw error when date has existing bookings', async () => {
      const dateWithBooking = new Date('2024-05-01');
      dateWithBooking.setHours(10, 0, 0, 0);
      
      // Add a custom booking on this date
      addMockCustomGuideBooking({
        id: 'custom-booking-test-001',
        bookingReference: 'WJ-TEST-CG001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        startDateTime: dateWithBooking,
        endDateTime: new Date(dateWithBooking.getTime() + 4 * 60 * 60 * 1000),
        hoursBooked: 4,
        hourlyRate: 200,
        totalPrice: 800,
        currency: Currency.SAR,
        location: 'Riyadh',
        requirements: 'Test requirements',
        status: BookingStatus.CONFIRMED,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(blockDate(testGuideId, dateWithBooking, 'Trying to block')).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should allow blocking date without reason', async () => {
      const dateToBlock = new Date('2024-04-02');
      await blockDate(testGuideId, dateToBlock);

      const blockedDates = await getBlockedDates(testGuideId);
      expect(blockedDates.length).toBe(1);
      expect(blockedDates[0].reason).toBeUndefined();
    });
  });

  describe('unblockDate', () => {
    beforeEach(async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);
      await blockDate(testGuideId, new Date('2024-04-01'), 'Test block');
    });

    it('should unblock a blocked date', async () => {
      await unblockDate(testGuideId, new Date('2024-04-01'));

      const blockedDates = await getBlockedDates(testGuideId);
      expect(blockedDates.length).toBe(0);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(unblockDate('non-existent', new Date())).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should do nothing when date is not blocked', async () => {
      await unblockDate(testGuideId, new Date('2024-04-15'));

      const blockedDates = await getBlockedDates(testGuideId);
      expect(blockedDates.length).toBe(1); // Original blocked date still there
    });

    it('should throw error when schedule does not exist', async () => {
      resetMockAvailabilitySchedules();
      await expect(unblockDate(testGuideId, new Date())).rejects.toThrow(
        AvailabilityError
      );
    });
  });

  describe('getBlockedDates', () => {
    it('should return empty array when no blocked dates', async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);

      const blockedDates = await getBlockedDates(testGuideId);
      expect(blockedDates).toEqual([]);
    });

    it('should return all blocked dates', async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);
      await blockDate(testGuideId, new Date('2024-04-01'), 'Day 1');
      await blockDate(testGuideId, new Date('2024-04-02'), 'Day 2');

      const blockedDates = await getBlockedDates(testGuideId);
      expect(blockedDates.length).toBe(2);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getBlockedDates('non-existent')).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should return empty array when no schedule exists', async () => {
      const blockedDates = await getBlockedDates(testGuideId);
      expect(blockedDates).toEqual([]);
    });
  });

  describe('setCustomAvailability', () => {
    beforeEach(async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);
    });

    it('should set custom availability for a specific date', async () => {
      const customDate = new Date('2024-04-10');
      const customSlots = [{ startTime: '14:00', endTime: '20:00' }];
      
      await setCustomAvailability(testGuideId, customDate, customSlots);

      const availability = await getAvailability(testGuideId, customDate);
      expect(availability.slots).toEqual(customSlots);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        setCustomAvailability('non-existent', new Date(), [])
      ).rejects.toThrow(AvailabilityError);
    });

    it('should override existing custom availability for same date', async () => {
      const customDate = new Date('2024-04-10');
      
      await setCustomAvailability(testGuideId, customDate, [{ startTime: '08:00', endTime: '12:00' }]);
      await setCustomAvailability(testGuideId, customDate, [{ startTime: '14:00', endTime: '18:00' }]);

      const availability = await getAvailability(testGuideId, customDate);
      expect(availability.slots).toHaveLength(1);
      expect(availability.slots[0].startTime).toBe('14:00');
    });

    it('should throw error when schedule does not exist', async () => {
      resetMockAvailabilitySchedules();
      await expect(
        setCustomAvailability(testGuideId, new Date(), [])
      ).rejects.toThrow(AvailabilityError);
    });
  });

  describe('getAvailability', () => {
    beforeEach(async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);
    });

    it('should return availability for a specific date', async () => {
      // Get a Monday
      const monday = new Date('2024-04-01'); // This is a Monday

      const availability = await getAvailability(testGuideId, monday);
      expect(availability.guideId).toBe(testGuideId);
      expect(availability.slots.length).toBeGreaterThanOrEqual(0);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getAvailability('non-existent', new Date())).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should return empty slots for blocked date', async () => {
      const blockedDate = new Date('2024-04-01');
      await blockDate(testGuideId, blockedDate, 'Blocked');

      const availability = await getAvailability(testGuideId, blockedDate);
      expect(availability.slots).toEqual([]);
    });

    it('should return custom availability when set', async () => {
      const customDate = new Date('2024-04-05');
      const customSlots = [{ startTime: '14:00', endTime: '20:00' }];
      await setCustomAvailability(testGuideId, customDate, customSlots);

      const availability = await getAvailability(testGuideId, customDate);
      expect(availability.slots).toEqual(customSlots);
    });

    it('should use guide availableHours as fallback', async () => {
      resetMockAvailabilitySchedules();

      // Get availability for a day the guide is available
      const sunday = new Date('2024-03-31'); // This is a Sunday
      const availability = await getAvailability(testGuideId, sunday);
      
      expect(availability.guideId).toBe(testGuideId);
    });
  });

  describe('getAvailabilityForMonth', () => {
    beforeEach(async () => {
      await setWeeklyAvailability(testGuideId, defaultWeeklySchedule);
    });

    it('should return availability for an entire month', async () => {
      const availability = await getAvailabilityForMonth(testGuideId, 4, 2024);

      expect(availability.month).toBe(4);
      expect(availability.year).toBe(2024);
      expect(availability.days.length).toBe(30); // April has 30 days
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getAvailabilityForMonth('non-existent', 4, 2024)).rejects.toThrow(
        AvailabilityError
      );
    });

    it('should mark blocked dates as unavailable', async () => {
      await blockDate(testGuideId, new Date('2024-04-15'), 'Blocked');

      const availability = await getAvailabilityForMonth(testGuideId, 4, 2024);
      const day15 = availability.days.find(d => new Date(d.date).getDate() === 15);
      
      expect(day15?.isBlocked).toBe(true);
      expect(day15?.isAvailable).toBe(false);
    });

    it('should indicate custom availability days', async () => {
      await setCustomAvailability(testGuideId, new Date('2024-04-20'), [
        { startTime: '12:00', endTime: '18:00' },
      ]);

      const availability = await getAvailabilityForMonth(testGuideId, 4, 2024);
      const day20 = availability.days.find(d => new Date(d.date).getDate() === 20);
      
      expect(day20?.hasCustomSchedule).toBe(true);
    });

    it('should use guide availableHours when no schedule exists', async () => {
      resetMockAvailabilitySchedules();

      const availability = await getAvailabilityForMonth(testGuideId, 4, 2024);
      expect(availability.days.length).toBe(30);
    });

    it('should handle different month lengths correctly', async () => {
      // February in non-leap year
      const febAvail = await getAvailabilityForMonth(testGuideId, 2, 2023);
      expect(febAvail.days.length).toBe(28);

      // February in leap year
      const febLeapAvail = await getAvailabilityForMonth(testGuideId, 2, 2024);
      expect(febLeapAvail.days.length).toBe(29);
    });
  });
});
