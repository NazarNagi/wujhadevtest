/**
 * Custom Guide Booking Service
 * Handles hourly guide bookings for registered tourists only
 */

import { CustomGuideBooking } from '../../models/CustomGuideBooking';
import { CreateCustomGuideBookingDTO, PriceBreakdown, AvailableSlots, AvailableTimeSlot } from '../../types/dto';
import { BookingStatus, Currency } from '../../types/enums';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import {
  addMockCustomGuideBooking,
  getMockCustomGuideBookingById,
  getMockCustomGuideBookingsByTourist,
  getMockCustomGuideBookingsByGuide,
  updateMockCustomGuideBooking,
} from '../../repositories/mockData/bookings';
import { generateId, generateBookingReference } from '../../utils/generators';
import { validateCustomGuideBooking } from '../shared/validationService';
import { CUSTOM_GUIDE_BOOKING } from '../../config/constants';

/**
 * Custom error class for custom guide booking errors
 */
export class CustomGuideBookingError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'CustomGuideBookingError';
  }
}

/**
 * Gets available time slots for a guide on a specific date
 * @param guideId - Guide ID
 * @param date - Date to check
 * @returns Available time slots
 * @throws CustomGuideBookingError if guide not found
 */
export async function getGuideAvailability(guideId: string, date: Date): Promise<AvailableSlots> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new CustomGuideBookingError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Get day of week
  const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const availability = guide.availableHours[dayOfWeek];

  if (!availability || !availability.isAvailable) {
    return {
      guideId,
      date,
      slots: [],
    };
  }

  // Get existing bookings for this guide on this date
  const existingBookings = getMockCustomGuideBookingsByGuide(guideId).filter((booking) => {
    const bookingDate = new Date(booking.startDateTime).toDateString();
    return bookingDate === new Date(date).toDateString() && booking.status !== BookingStatus.CANCELLED;
  });

  // Generate time slots based on availability
  const slots: AvailableTimeSlot[] = [];
  for (const slot of availability.slots) {
    const startHour = parseInt(slot.start.split(':')[0], 10);
    const endHour = parseInt(slot.end.split(':')[0], 10);

    for (let hour = startHour; hour < endHour; hour++) {
      const slotStart = `${hour.toString().padStart(2, '0')}:00`;
      const slotEnd = `${(hour + 1).toString().padStart(2, '0')}:00`;

      // Check if this slot conflicts with existing bookings
      const isBooked = existingBookings.some((booking) => {
        const bookingStartHour = new Date(booking.startDateTime).getHours();
        const bookingEndHour = new Date(booking.endDateTime).getHours();
        return hour >= bookingStartHour && hour < bookingEndHour;
      });

      slots.push({
        startTime: slotStart,
        endTime: slotEnd,
        isAvailable: !isBooked,
      });
    }
  }

  return {
    guideId,
    date,
    slots,
  };
}

/**
 * Creates a custom guide booking (hourly)
 * @param touristId - Tourist ID (required for custom bookings)
 * @param data - Booking data
 * @returns Created custom guide booking
 * @throws CustomGuideBookingError if booking fails
 */
export async function createCustomGuideBooking(
  touristId: string,
  data: CreateCustomGuideBookingDTO
): Promise<CustomGuideBooking> {
  // Verify tourist exists
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new CustomGuideBookingError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Verify guide exists
  const guide = getMockGuideById(data.guideId);
  if (!guide) {
    throw new CustomGuideBookingError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Validate booking
  const validation = validateCustomGuideBooking({
    hours: data.hours,
    startDateTime: new Date(data.startDateTime),
    location: data.location,
  });
  if (!validation.isValid) {
    throw new CustomGuideBookingError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Check guide availability
  const availability = await getGuideAvailability(data.guideId, new Date(data.startDateTime));
  const startHour = new Date(data.startDateTime).getHours();
  const requiredSlots = availability.slots.slice(
    availability.slots.findIndex((s) => parseInt(s.startTime.split(':')[0], 10) === startHour),
    availability.slots.findIndex((s) => parseInt(s.startTime.split(':')[0], 10) === startHour) + data.hours
  );

  if (requiredSlots.length < data.hours || requiredSlots.some((s) => !s.isAvailable)) {
    throw new CustomGuideBookingError(
      'Requested time slots are not available',
      'SLOTS_NOT_AVAILABLE'
    );
  }

  // Calculate price
  const priceBreakdown = await calculateCustomBookingPrice(data.guideId, data.hours);

  // Calculate end time
  const endDateTime = new Date(data.startDateTime);
  endDateTime.setHours(endDateTime.getHours() + data.hours);

  // Create booking
  const booking: CustomGuideBooking = {
    id: generateId(),
    bookingReference: generateBookingReference(),
    guideId: data.guideId,
    touristId,
    startDateTime: new Date(data.startDateTime),
    endDateTime,
    hoursBooked: data.hours,
    hourlyRate: guide.hourlyRate,
    totalPrice: priceBreakdown.total,
    currency: Currency.SAR,
    location: data.location,
    requirements: data.requirements,
    status: BookingStatus.PENDING,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Save booking
  addMockCustomGuideBooking(booking);

  return booking;
}

/**
 * Calculates the price breakdown for a custom guide booking
 * @param guideId - Guide ID
 * @param hours - Number of hours
 * @returns Price breakdown
 * @throws CustomGuideBookingError if guide not found
 */
export async function calculateCustomBookingPrice(
  guideId: string,
  hours: number
): Promise<PriceBreakdown> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new CustomGuideBookingError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const subtotal = guide.hourlyRate * hours;
  const serviceFee = (subtotal * CUSTOM_GUIDE_BOOKING.SERVICE_FEE_PERCENT) / 100;
  const taxableAmount = subtotal + serviceFee;
  const taxes = (taxableAmount * CUSTOM_GUIDE_BOOKING.TAX_PERCENT) / 100;
  const total = subtotal + serviceFee + taxes;

  return {
    hourlyRate: guide.hourlyRate,
    hours,
    subtotal,
    serviceFee,
    taxes,
    total: Math.round(total * 100) / 100, // Round to 2 decimal places
    currency: Currency.SAR,
  };
}

/**
 * Gets all custom guide bookings for a tourist
 * @param touristId - Tourist ID
 * @returns List of custom guide bookings
 */
export async function getMyCustomGuideBookings(touristId: string): Promise<CustomGuideBooking[]> {
  return getMockCustomGuideBookingsByTourist(touristId);
}

/**
 * Gets a custom guide booking by ID
 * @param touristId - Tourist ID
 * @param bookingId - Booking ID
 * @returns Custom guide booking
 * @throws CustomGuideBookingError if not found or unauthorized
 */
export async function getCustomGuideBookingDetails(
  touristId: string,
  bookingId: string
): Promise<CustomGuideBooking & { guide: { firstName: string; lastName: string; phone: string } }> {
  const booking = getMockCustomGuideBookingById(bookingId);

  if (!booking) {
    throw new CustomGuideBookingError('Booking not found', 'NOT_FOUND');
  }

  if (booking.touristId !== touristId) {
    throw new CustomGuideBookingError('Unauthorized access to booking', 'UNAUTHORIZED');
  }

  const guide = getMockGuideById(booking.guideId);
  if (!guide) {
    throw new CustomGuideBookingError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  return {
    ...booking,
    guide: {
      firstName: guide.firstName,
      lastName: guide.lastName,
      phone: guide.phone,
    },
  };
}

/**
 * Cancels a custom guide booking
 * @param touristId - Tourist ID
 * @param bookingId - Booking ID
 * @returns Updated booking
 * @throws CustomGuideBookingError if cancellation fails
 */
export async function cancelCustomGuideBooking(
  touristId: string,
  bookingId: string
): Promise<CustomGuideBooking> {
  const booking = getMockCustomGuideBookingById(bookingId);

  if (!booking) {
    throw new CustomGuideBookingError('Booking not found', 'NOT_FOUND');
  }

  if (booking.touristId !== touristId) {
    throw new CustomGuideBookingError('Unauthorized access to booking', 'UNAUTHORIZED');
  }

  if (booking.status === BookingStatus.CANCELLED) {
    throw new CustomGuideBookingError('Booking is already cancelled', 'ALREADY_CANCELLED');
  }

  if (booking.status === BookingStatus.COMPLETED) {
    throw new CustomGuideBookingError('Cannot cancel a completed booking', 'CANNOT_CANCEL');
  }

  const updatedBooking = updateMockCustomGuideBooking(bookingId, {
    status: BookingStatus.CANCELLED,
  });

  if (!updatedBooking) {
    throw new CustomGuideBookingError('Failed to cancel booking', 'CANCEL_FAILED');
  }

  return updatedBooking;
}
