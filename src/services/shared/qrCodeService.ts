/**
 * QR Code Service - Mock implementation for generating and validating QR codes
 * 
 * IMPORTANT: This is a mock implementation for development/testing purposes.
 * The generated "QR codes" are NOT actual QR code images - they are base64-encoded
 * JSON data formatted as a data URL. In production, use a library like 'qrcode'
 * to generate actual scannable QR code images.
 */

/**
 * Generates a QR code for a ticket
 * 
 * NOTE: This mock implementation returns base64-encoded JSON data, NOT an actual
 * QR code image. Replace with a proper QR code library (e.g., 'qrcode') for production.
 * 
 * @param ticketNumber - The ticket number
 * @param bookingId - The booking ID
 * @returns Base64 encoded data in data URL format (mock - not a real QR image)
 */
export function generateQRCode(ticketNumber: string, bookingId: string): string {
  // Mock implementation - In production, use a library like 'qrcode'
  const qrData = JSON.stringify({
    type: 'WUJHA_TICKET',
    ticketNumber,
    bookingId,
    timestamp: Date.now(),
  });

  // Return mock base64 data (NOT an actual QR code image)
  // In production, replace with actual QR code generation
  return `data:image/png;base64,${Buffer.from(qrData).toString('base64')}`;
}

/**
 * Validates a QR code and extracts ticket information
 * @param qrCode - The QR code data
 * @returns Decoded ticket information or null if invalid
 */
export function validateQRCode(qrCode: string): { ticketNumber: string; bookingId: string } | null {
  try {
    // Remove the data URL prefix if present
    const base64Data = qrCode.replace(/^data:image\/png;base64,/, '');
    const decodedData = Buffer.from(base64Data, 'base64').toString('utf-8');
    const parsed = JSON.parse(decodedData);

    if (parsed.type !== 'WUJHA_TICKET') {
      return null;
    }

    return {
      ticketNumber: parsed.ticketNumber,
      bookingId: parsed.bookingId,
    };
  } catch {
    return null;
  }
}

/**
 * Generates a unique QR code identifier
 */
export function generateQRIdentifier(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let identifier = '';
  for (let i = 0; i < 16; i++) {
    identifier += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return identifier;
}
