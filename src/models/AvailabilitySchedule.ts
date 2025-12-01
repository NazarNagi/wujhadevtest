/**
 * Time slot for availability
 */
export interface TimeSlot {
  /** Start time in HH:mm format */
  startTime: string;
  /** End time in HH:mm format */
  endTime: string;
}

/**
 * Day availability configuration
 */
export interface DayAvailability {
  /** Whether the guide is available on this day */
  isAvailable: boolean;
  /** Available time slots for this day */
  slots: TimeSlot[];
}

/**
 * Weekly schedule by day name
 */
export interface WeeklySchedule {
  sunday?: DayAvailability;
  monday?: DayAvailability;
  tuesday?: DayAvailability;
  wednesday?: DayAvailability;
  thursday?: DayAvailability;
  friday?: DayAvailability;
  saturday?: DayAvailability;
  [day: string]: DayAvailability | undefined;
}

/**
 * Blocked date entry
 */
export interface BlockedDate {
  /** Date that is blocked */
  date: Date;
  /** Reason for blocking (optional) */
  reason?: string;
}

/**
 * Custom availability for a specific date
 */
export interface CustomDateAvailability {
  /** The specific date */
  date: Date;
  /** Available slots for this date */
  slots: TimeSlot[];
}

/**
 * Availability Schedule entity - manages guide's availability for custom bookings
 */
export interface AvailabilitySchedule {
  /** Guide's unique identifier */
  guideId: string;
  /** Weekly recurring schedule */
  weeklySchedule: WeeklySchedule;
  /** Specific dates the guide is unavailable */
  blockedDates: BlockedDate[];
  /** Custom availability that overrides weekly schedule */
  customAvailability: CustomDateAvailability[];
}
