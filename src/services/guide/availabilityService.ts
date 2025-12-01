/**
 * Availability Service for Guide
 * Handles availability management for custom hourly bookings
 */

import { TimeSlot, WeeklySchedule, BlockedDate } from '../../models/AvailabilitySchedule';
import { MonthlyAvailability, AvailableSlots } from '../../types/dto/guide';
import { getMockGuideById } from '../../repositories/mockData/guides';
import {
  getMockAvailabilitySchedule,
  updateMockAvailabilitySchedule,
  addMockAvailabilitySchedule,
} from '../../repositories/mockData/guideStores';
import { getMockCustomGuideBookingsByGuide } from '../../repositories/mockData/bookings';
import { BookingStatus } from '../../types/enums';

/**
 * Custom error class for availability errors
 */
export class AvailabilityError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'AvailabilityError';
  }
}

/**
 * Gets day name from date
 */
function getDayName(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
}

/**
 * Sets weekly availability schedule
 * @param guideId - Guide ID
 * @param schedule - Weekly schedule
 */
export async function setWeeklyAvailability(guideId: string, schedule: WeeklySchedule): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  let availabilitySchedule = getMockAvailabilitySchedule(guideId);

  if (!availabilitySchedule) {
    addMockAvailabilitySchedule({
      guideId,
      weeklySchedule: schedule,
      blockedDates: [],
      customAvailability: [],
    });
  } else {
    updateMockAvailabilitySchedule(guideId, { weeklySchedule: schedule });
  }
}

/**
 * Updates availability for a specific day
 * @param guideId - Guide ID
 * @param day - Day of week (lowercase)
 * @param slots - Time slots
 */
export async function updateDayAvailability(
  guideId: string,
  day: string,
  slots: TimeSlot[]
): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const validDays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  if (!validDays.includes(day.toLowerCase())) {
    throw new AvailabilityError('Invalid day of week', 'INVALID_DAY');
  }

  let availabilitySchedule = getMockAvailabilitySchedule(guideId);

  if (!availabilitySchedule) {
    throw new AvailabilityError('Availability schedule not found', 'SCHEDULE_NOT_FOUND');
  }

  const updatedSchedule: WeeklySchedule = {
    ...availabilitySchedule.weeklySchedule,
    [day.toLowerCase()]: {
      isAvailable: slots.length > 0,
      slots,
    },
  };

  updateMockAvailabilitySchedule(guideId, { weeklySchedule: updatedSchedule });
}

/**
 * Blocks a specific date
 * @param guideId - Guide ID
 * @param date - Date to block
 * @param reason - Optional reason
 */
export async function blockDate(guideId: string, date: Date, reason?: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const availabilitySchedule = getMockAvailabilitySchedule(guideId);

  if (!availabilitySchedule) {
    throw new AvailabilityError('Availability schedule not found', 'SCHEDULE_NOT_FOUND');
  }

  const dateToBlock = new Date(date);
  dateToBlock.setHours(0, 0, 0, 0);

  // Check if already blocked
  const isAlreadyBlocked = availabilitySchedule.blockedDates.some(
    (bd) => new Date(bd.date).toDateString() === dateToBlock.toDateString()
  );

  if (isAlreadyBlocked) {
    throw new AvailabilityError('Date is already blocked', 'ALREADY_BLOCKED');
  }

  // Check for existing bookings on this date
  const bookings = getMockCustomGuideBookingsByGuide(guideId);
  const hasBookings = bookings.some(
    (b) =>
      new Date(b.startDateTime).toDateString() === dateToBlock.toDateString() &&
      b.status !== BookingStatus.CANCELLED
  );

  if (hasBookings) {
    throw new AvailabilityError(
      'Cannot block date with existing bookings',
      'HAS_BOOKINGS'
    );
  }

  const updatedBlockedDates: BlockedDate[] = [
    ...availabilitySchedule.blockedDates,
    { date: dateToBlock, reason },
  ];

  updateMockAvailabilitySchedule(guideId, { blockedDates: updatedBlockedDates });
}

/**
 * Unblocks a specific date
 * @param guideId - Guide ID
 * @param date - Date to unblock
 */
export async function unblockDate(guideId: string, date: Date): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const availabilitySchedule = getMockAvailabilitySchedule(guideId);

  if (!availabilitySchedule) {
    throw new AvailabilityError('Availability schedule not found', 'SCHEDULE_NOT_FOUND');
  }

  const dateToUnblock = new Date(date);
  dateToUnblock.setHours(0, 0, 0, 0);

  const updatedBlockedDates = availabilitySchedule.blockedDates.filter(
    (bd) => new Date(bd.date).toDateString() !== dateToUnblock.toDateString()
  );

  updateMockAvailabilitySchedule(guideId, { blockedDates: updatedBlockedDates });
}

/**
 * Gets all blocked dates for a guide
 * @param guideId - Guide ID
 * @returns List of blocked dates
 */
export async function getBlockedDates(guideId: string): Promise<BlockedDate[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const availabilitySchedule = getMockAvailabilitySchedule(guideId);

  if (!availabilitySchedule) {
    return [];
  }

  return availabilitySchedule.blockedDates;
}

/**
 * Sets custom availability for a specific date (overrides weekly schedule)
 * @param guideId - Guide ID
 * @param date - Date
 * @param slots - Time slots
 */
export async function setCustomAvailability(
  guideId: string,
  date: Date,
  slots: TimeSlot[]
): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const availabilitySchedule = getMockAvailabilitySchedule(guideId);

  if (!availabilitySchedule) {
    throw new AvailabilityError('Availability schedule not found', 'SCHEDULE_NOT_FOUND');
  }

  const customDate = new Date(date);
  customDate.setHours(0, 0, 0, 0);

  // Remove existing custom availability for this date
  const filteredCustom = availabilitySchedule.customAvailability.filter(
    (ca) => new Date(ca.date).toDateString() !== customDate.toDateString()
  );

  // Add new custom availability
  const updatedCustomAvailability = [...filteredCustom, { date: customDate, slots }];

  updateMockAvailabilitySchedule(guideId, { customAvailability: updatedCustomAvailability });
}

/**
 * Gets availability for a specific date
 * @param guideId - Guide ID
 * @param date - Date to check
 * @returns Available slots
 */
export async function getAvailability(guideId: string, date: Date): Promise<AvailableSlots> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const availabilitySchedule = getMockAvailabilitySchedule(guideId);
  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  // Check if date is blocked
  if (availabilitySchedule) {
    const isBlocked = availabilitySchedule.blockedDates.some(
      (bd) => new Date(bd.date).toDateString() === checkDate.toDateString()
    );

    if (isBlocked) {
      return { guideId, date: checkDate, slots: [] };
    }

    // Check for custom availability
    const customAvail = availabilitySchedule.customAvailability.find(
      (ca) => new Date(ca.date).toDateString() === checkDate.toDateString()
    );

    if (customAvail) {
      return {
        guideId,
        date: checkDate,
        slots: customAvail.slots,
      };
    }

    // Use weekly schedule
    const dayName = getDayName(checkDate);
    const dayAvail = availabilitySchedule.weeklySchedule[dayName];

    if (!dayAvail || !dayAvail.isAvailable) {
      return { guideId, date: checkDate, slots: [] };
    }

    return {
      guideId,
      date: checkDate,
      slots: dayAvail.slots,
    };
  }

  // Use guide's available hours as fallback
  const dayName = getDayName(checkDate);
  const dayAvail = guide.availableHours[dayName];

  if (!dayAvail || !dayAvail.isAvailable) {
    return { guideId, date: checkDate, slots: [] };
  }

  return {
    guideId,
    date: checkDate,
    slots: dayAvail.slots.map((s) => ({
      startTime: s.start,
      endTime: s.end,
    })),
  };
}

/**
 * Gets availability for an entire month
 * @param guideId - Guide ID
 * @param month - Month (1-12)
 * @param year - Year
 * @returns Monthly availability
 */
export async function getAvailabilityForMonth(
  guideId: string,
  month: number,
  year: number
): Promise<MonthlyAvailability> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new AvailabilityError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const availabilitySchedule = getMockAvailabilitySchedule(guideId);

  // Get number of days in month
  const daysInMonth = new Date(year, month, 0).getDate();
  const days: MonthlyAvailability['days'] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    const dayName = getDayName(date);

    let isAvailable = false;
    let slots: TimeSlot[] = [];
    let isBlocked = false;
    let hasCustomSchedule = false;

    if (availabilitySchedule) {
      // Check if blocked
      isBlocked = availabilitySchedule.blockedDates.some(
        (bd) => new Date(bd.date).toDateString() === date.toDateString()
      );

      // Check for custom availability
      const customAvail = availabilitySchedule.customAvailability.find(
        (ca) => new Date(ca.date).toDateString() === date.toDateString()
      );

      if (customAvail) {
        hasCustomSchedule = true;
        slots = customAvail.slots;
        isAvailable = !isBlocked && slots.length > 0;
      } else {
        // Use weekly schedule
        const dayAvail = availabilitySchedule.weeklySchedule[dayName];
        if (dayAvail) {
          slots = dayAvail.slots;
          isAvailable = !isBlocked && dayAvail.isAvailable;
        }
      }
    } else {
      // Use guide's available hours
      const dayAvail = guide.availableHours[dayName];
      if (dayAvail) {
        isAvailable = dayAvail.isAvailable;
        slots = dayAvail.slots.map((s) => ({
          startTime: s.start,
          endTime: s.end,
        }));
      }
    }

    days.push({
      date,
      isAvailable,
      slots,
      isBlocked,
      hasCustomSchedule,
    });
  }

  return {
    month,
    year,
    days,
  };
}
