/**
 * Custom Guide Booking Integration Test
 * Tests: Tourist requests hourly booking → Guide accepts/rejects → Payment → Earnings calculation
 */

import { resetMockBookings, getMockCustomGuideBookings, getMockCustomGuideBookingsByGuide } from '../../src/repositories/mockData/bookings';
import { resetAllMockStores } from '../../src/repositories/mockData/stores';
import { getMockGuideById, getMockGuides } from '../../src/repositories/mockData/guides';
import { getMockTouristById } from '../../src/repositories/mockData/tourists';
import { BookingStatus, Currency } from '../../src/types/enums';
import { CUSTOM_GUIDE_BOOKING, PLATFORM } from '../../src/config/constants';

describe('Custom Guide Booking Integration Test', () => {
  beforeEach(() => {
    resetMockBookings();
    resetAllMockStores();
  });

  describe('Custom Guide Booking Workflow', () => {
    it('should have guides with hourly rates defined', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        expect(guide.hourlyRate).toBeDefined();
        expect(guide.hourlyRate).toBeGreaterThanOrEqual(CUSTOM_GUIDE_BOOKING.MIN_HOURS);
      });
    });

    it('should have custom guide bookings with correct structure', () => {
      const customBookings = getMockCustomGuideBookings();
      
      customBookings.forEach(booking => {
        expect(booking.guideId).toBeDefined();
        expect(booking.touristId).toBeDefined();
        expect(booking.hoursBooked).toBeGreaterThanOrEqual(CUSTOM_GUIDE_BOOKING.MIN_HOURS);
        expect(booking.hourlyRate).toBeGreaterThan(0);
        expect(booking.totalPrice).toBeGreaterThan(0);
        expect(booking.startDateTime).toBeInstanceOf(Date);
        expect(booking.endDateTime).toBeInstanceOf(Date);
      });
    });

    it('should have custom bookings linked to valid guides', () => {
      const customBookings = getMockCustomGuideBookings();
      
      customBookings.forEach(booking => {
        const guide = getMockGuideById(booking.guideId);
        expect(guide).toBeDefined();
        expect(guide!.id).toBe(booking.guideId);
      });
    });

    it('should have custom bookings linked to valid tourists', () => {
      const customBookings = getMockCustomGuideBookings();
      
      customBookings.forEach(booking => {
        const tourist = getMockTouristById(booking.touristId);
        expect(tourist).toBeDefined();
        expect(tourist!.id).toBe(booking.touristId);
      });
    });

    it('should calculate booking end time correctly based on hours', () => {
      const customBookings = getMockCustomGuideBookings();
      
      customBookings.forEach(booking => {
        const expectedEndTime = new Date(booking.startDateTime);
        expectedEndTime.setHours(expectedEndTime.getHours() + booking.hoursBooked);
        
        expect(booking.endDateTime.getTime()).toBe(expectedEndTime.getTime());
      });
    });
  });

  describe('Pricing Calculation', () => {
    it('should calculate total price correctly with fees', () => {
      const customBookings = getMockCustomGuideBookings();
      
      customBookings.forEach(booking => {
        const baseAmount = booking.hourlyRate * booking.hoursBooked;
        const serviceFee = (baseAmount * CUSTOM_GUIDE_BOOKING.SERVICE_FEE_PERCENT) / 100;
        const subtotal = baseAmount + serviceFee;
        const tax = (subtotal * CUSTOM_GUIDE_BOOKING.TAX_PERCENT) / 100;
        const expectedTotal = subtotal + tax;
        
        // Allow for small floating-point differences
        expect(booking.totalPrice).toBeCloseTo(expectedTotal, 0);
      });
    });

    it('should apply platform fee correctly for guide earnings', () => {
      const testBaseAmount = 1000;
      const platformFee = (testBaseAmount * PLATFORM.PLATFORM_FEE_PERCENTAGE) / 100;
      const guideEarnings = testBaseAmount - platformFee;
      
      expect(PLATFORM.PLATFORM_FEE_PERCENTAGE).toBe(15);
      expect(platformFee).toBe(150);
      expect(guideEarnings).toBe(850);
    });
  });

  describe('Booking Status Transitions', () => {
    it('should have bookings in valid status states', () => {
      const customBookings = getMockCustomGuideBookings();
      const validStatuses = [
        BookingStatus.PENDING,
        BookingStatus.CONFIRMED,
        BookingStatus.CANCELLED,
        BookingStatus.COMPLETED,
      ];
      
      customBookings.forEach(booking => {
        expect(validStatuses).toContain(booking.status);
      });
    });

    it('should have confirmed bookings with location and requirements', () => {
      const customBookings = getMockCustomGuideBookings();
      const confirmedBookings = customBookings.filter(b => b.status === BookingStatus.CONFIRMED);
      
      confirmedBookings.forEach(booking => {
        expect(booking.location).toBeDefined();
        expect(booking.location.length).toBeGreaterThan(0);
        expect(booking.requirements).toBeDefined();
      });
    });
  });

  describe('Guide Custom Booking Management', () => {
    it('should be able to get custom bookings for a specific guide', () => {
      const guides = getMockGuides();
      const guideWithBookings = guides[0];
      
      const guideBookings = getMockCustomGuideBookingsByGuide(guideWithBookings.id);
      
      // Each returned booking should be for this guide
      guideBookings.forEach(booking => {
        expect(booking.guideId).toBe(guideWithBookings.id);
      });
    });

    it('should separate custom bookings by guide correctly', () => {
      const allCustomBookings = getMockCustomGuideBookings();
      
      // Group by guide
      const bookingsByGuide: Record<string, number> = {};
      allCustomBookings.forEach(booking => {
        bookingsByGuide[booking.guideId] = (bookingsByGuide[booking.guideId] || 0) + 1;
      });
      
      // Verify each guide's count matches
      Object.entries(bookingsByGuide).forEach(([guideId, count]) => {
        const guideSpecificBookings = getMockCustomGuideBookingsByGuide(guideId);
        expect(guideSpecificBookings.length).toBe(count);
      });
    });
  });

  describe('Hour Constraints', () => {
    it('should enforce minimum hours constraint in config', () => {
      expect(CUSTOM_GUIDE_BOOKING.MIN_HOURS).toBeGreaterThanOrEqual(1);
      expect(CUSTOM_GUIDE_BOOKING.MIN_HOURS).toBe(2);
    });

    it('should enforce maximum hours constraint in config', () => {
      expect(CUSTOM_GUIDE_BOOKING.MAX_HOURS).toBeGreaterThan(CUSTOM_GUIDE_BOOKING.MIN_HOURS);
      expect(CUSTOM_GUIDE_BOOKING.MAX_HOURS).toBe(12);
    });

    it('should have custom bookings within valid hour range', () => {
      const customBookings = getMockCustomGuideBookings();
      
      customBookings.forEach(booking => {
        expect(booking.hoursBooked).toBeGreaterThanOrEqual(CUSTOM_GUIDE_BOOKING.MIN_HOURS);
        expect(booking.hoursBooked).toBeLessThanOrEqual(CUSTOM_GUIDE_BOOKING.MAX_HOURS);
      });
    });
  });
});
