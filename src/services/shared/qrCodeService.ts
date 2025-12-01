/**
 * QR Code Service - Mock implementation for generating and validating QR codes
 */

/**
 * Generates a QR code for a ticket
 * @param ticketNumber - The ticket number
 * @param bookingId - The booking ID
 * @returns Base64 encoded QR code image data
 */
export function generateQRCode(ticketNumber: string, bookingId: string): string {
  // Mock implementation - In production, use a library like 'qrcode'
  const qrData = JSON.stringify({
    type: 'WUJHA_TICKET',
    ticketNumber,
    bookingId,
    timestamp: Date.now(),
  });

  // Return mock base64 QR code data
  // In production, this would be actual QR code image data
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
