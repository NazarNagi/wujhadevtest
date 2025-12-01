/**
 * Booking Reference Utility
 * Validates booking reference codes
 */

/**
 * Validate booking reference format
 * Supports both old format (WJT-XXXXXX) and new format (WJ-YYYY-XXXXXX)
 * @param reference - Booking reference to validate
 * @returns true if valid format
 */
export function isValidBookingReference(reference: string): boolean {
  // New format: WJ-YYYY-XXXXXX
  const newPattern = /^WJ-\d{4}-[A-HJ-NP-Z2-9]{6}$/;
  // Old format: WJT-XXXXXX
  const oldPattern = /^WJT-[A-HJ-NP-Z2-9]{6}$/;
  return newPattern.test(reference) || oldPattern.test(reference);
}

/**
 * Parse booking reference into components
 * @param reference - Booking reference to parse
 * @returns Parsed components or null if invalid
 */
export function parseBookingReference(reference: string): {
  prefix: string;
  year?: number;
  code: string;
} | null {
  // New format: WJ-YYYY-XXXXXX
  const newPattern = /^(WJ)-(\d{4})-([A-HJ-NP-Z2-9]{6})$/;
  const newMatch = reference.match(newPattern);
  
  if (newMatch) {
    return {
      prefix: newMatch[1],
      year: parseInt(newMatch[2], 10),
      code: newMatch[3],
    };
  }
  
  // Old format: WJT-XXXXXX
  const oldPattern = /^(WJT)-([A-HJ-NP-Z2-9]{6})$/;
  const oldMatch = reference.match(oldPattern);
  
  if (oldMatch) {
    return {
      prefix: oldMatch[1],
      code: oldMatch[2],
    };
  }
  
  return null;
}
