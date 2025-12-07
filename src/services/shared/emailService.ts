/**
 * Email Service - Production-ready email sending
 * 
 * Supports two modes:
 * 1. SMTP mode: Sends real emails when SMTP_HOST is configured
 * 2. Mock mode: Logs emails to console when SMTP is not configured
 */

import nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  body: string;
  html?: string;
  attachments?: { filename: string; content: Buffer }[];
}

// Check if SMTP is configured
const isSmtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

// Create transporter only if SMTP is configured
let transporter: nodemailer.Transporter | null = null;

if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  console.log('[EMAIL] SMTP configured - emails will be sent');
} else {
  console.log('[EMAIL] SMTP not configured - emails will be logged to console');
}

/**
 * Sends an email (real or mock based on configuration)
 * @param options - Email options
 * @returns Promise resolving to success status
 */
export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; messageId: string }> {
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

  if (transporter && isSmtpConfigured) {
    // Real SMTP sending
    try {
      const result = await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@wujhatrip.com',
        to: options.to,
        subject: options.subject,
        text: options.body,
        html: options.html,
        attachments: options.attachments?.map(a => ({
          filename: a.filename,
          content: a.content,
        })),
      });

      console.log(`[EMAIL] Sent to: ${options.to} | Subject: ${options.subject}`);
      return { success: true, messageId: result.messageId || messageId };
    } catch (error) {
      console.error(`[EMAIL] Failed to send to ${options.to}:`, error);
      throw error;
    }
  } else {
    // Mock implementation - log the email
    console.log(`[EMAIL-MOCK] To: ${options.to}`);
    console.log(`[EMAIL-MOCK] Subject: ${options.subject}`);
    console.log(`[EMAIL-MOCK] Body: ${options.body.substring(0, 100)}...`);

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 50));

    return { success: true, messageId };
  }
}

/**
 * Sends a welcome email to a new tourist
 */
export async function sendWelcomeEmail(email: string, firstName: string): Promise<void> {
  await sendEmail({
    to: email,
    subject: 'Welcome to Wujha Trip!',
    body: `Hi ${firstName},\n\nWelcome to Wujha Trip! We're excited to help you explore Saudi Arabia.\n\nBest regards,\nThe Wujha Trip Team`,
  });
}

/**
 * Sends a booking confirmation email
 */
export async function sendBookingConfirmationEmail(
  email: string,
  touristName: string,
  bookingReference: string,
  tripTitle: string,
  tripDate: Date
): Promise<void> {
  await sendEmail({
    to: email,
    subject: `Booking Confirmed - ${bookingReference}`,
    body: `Hi ${touristName},\n\nYour booking has been confirmed!\n\nTrip: ${tripTitle}\nDate: ${tripDate.toLocaleDateString()}\nReference: ${bookingReference}\n\nWe look forward to seeing you!\n\nBest regards,\nThe Wujha Trip Team`,
  });
}

/**
 * Sends an invoice email
 */
export async function sendInvoiceEmail(
  email: string,
  touristName: string,
  invoiceNumber: string,
  pdfBuffer?: Buffer
): Promise<void> {
  const attachments = pdfBuffer
    ? [{ filename: `${invoiceNumber}.pdf`, content: pdfBuffer }]
    : undefined;

  await sendEmail({
    to: email,
    subject: `Invoice ${invoiceNumber} - Wujha Trip`,
    body: `Hi ${touristName},\n\nPlease find attached your invoice ${invoiceNumber}.\n\nThank you for choosing Wujha Trip!\n\nBest regards,\nThe Wujha Trip Team`,
    attachments,
  });
}

/**
 * Sends a ticket email
 */
export async function sendTicketEmail(
  email: string,
  touristName: string,
  ticketNumber: string,
  tripTitle: string,
  pdfBuffer?: Buffer
): Promise<void> {
  const attachments = pdfBuffer
    ? [{ filename: `Ticket-${ticketNumber}.pdf`, content: pdfBuffer }]
    : undefined;

  await sendEmail({
    to: email,
    subject: `Your Ticket for ${tripTitle} - ${ticketNumber}`,
    body: `Hi ${touristName},\n\nPlease find attached your ticket for ${tripTitle}.\n\nTicket Number: ${ticketNumber}\n\nPlease show this ticket at the meeting point.\n\nBest regards,\nThe Wujha Trip Team`,
    attachments,
  });
}

/**
 * Sends a password reset email
 */
export async function sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
  // In a real app, this would be a link to the reset page
  const resetLink = `https://wujhatrip.com/reset-password?token=${resetToken}`;

  await sendEmail({
    to: email,
    subject: 'Password Reset Request - Wujha Trip',
    body: `You have requested to reset your password.\n\nClick the link below to reset your password:\n${resetLink}\n\nThis link will expire in 1 hour.\n\nIf you didn't request this, please ignore this email.\n\nBest regards,\nThe Wujha Trip Team`,
  });
}

/**
 * Sends an email verification email
 */
export async function sendEmailVerificationEmail(email: string, verificationToken: string): Promise<void> {
  // In a real app, this would be a link to verify the email
  const verifyLink = `https://wujhatrip.com/verify-email?token=${verificationToken}`;

  await sendEmail({
    to: email,
    subject: 'Verify Your Email - Wujha Trip',
    body: `Please verify your email address by clicking the link below:\n${verifyLink}\n\nThis link will expire in 24 hours.\n\nBest regards,\nThe Wujha Trip Team`,
  });
}

/**
 * Sends a cancellation confirmation email
 */
export async function sendCancellationEmail(
  email: string,
  touristName: string,
  bookingReference: string,
  refundAmount?: number
): Promise<void> {
  let body = `Hi ${touristName},\n\nYour booking ${bookingReference} has been cancelled.`;

  if (refundAmount && refundAmount > 0) {
    body += `\n\nA refund of SAR ${refundAmount.toFixed(2)} will be processed within 5-7 business days.`;
  }

  body += `\n\nWe hope to see you again soon!\n\nBest regards,\nThe Wujha Trip Team`;

  await sendEmail({
    to: email,
    subject: `Booking Cancelled - ${bookingReference}`,
    body,
  });
}
