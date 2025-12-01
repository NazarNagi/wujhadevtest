import { Payment } from '../../models/Payment';
import { Invoice } from '../../models/Invoice';
import { Ticket } from '../../models/Ticket';
import { Review } from '../../models/Review';
import { Notification } from '../../models/Notification';
import { PaymentMethod } from '../../models/PaymentMethod';
import {
  PaymentStatus,
  PaymentMethodType,
  Currency,
  TicketStatus,
  NotificationType,
} from '../../types/enums';

/**
 * Mock payments store
 */
export let mockPayments: Payment[] = [
  {
    id: 'payment-001',
    bookingId: 'booking-001',
    amount: 1700,
    currency: Currency.SAR,
    method: PaymentMethodType.CARD,
    status: PaymentStatus.COMPLETED,
    transactionId: 'TXN-1234567890',
    paidAt: new Date('2024-01-10'),
    invoiceNumber: 'INV-20240110-00001',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'payment-002',
    bookingId: 'booking-003',
    amount: 2000,
    currency: Currency.SAR,
    method: PaymentMethodType.MADA,
    status: PaymentStatus.COMPLETED,
    transactionId: 'TXN-2345678901',
    paidAt: new Date('2023-12-01'),
    invoiceNumber: 'INV-20231201-00001',
    createdAt: new Date('2023-12-01'),
    updatedAt: new Date('2023-12-01'),
  },
  {
    id: 'payment-003',
    bookingId: 'booking-004',
    amount: 5000,
    currency: Currency.SAR,
    method: PaymentMethodType.CARD,
    status: PaymentStatus.COMPLETED,
    transactionId: 'TXN-3456789012',
    paidAt: new Date('2024-01-15'),
    invoiceNumber: 'INV-20240115-00001',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'payment-004',
    bookingId: 'booking-005',
    amount: 850,
    currency: Currency.SAR,
    method: PaymentMethodType.CARD,
    status: PaymentStatus.REFUNDED,
    transactionId: 'TXN-4567890123',
    paidAt: new Date('2024-01-05'),
    refundedAt: new Date('2024-01-08'),
    invoiceNumber: 'INV-20240105-00001',
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-08'),
  },
];

/**
 * Mock invoices store
 */
export let mockInvoices: Invoice[] = [
  {
    id: 'invoice-001',
    paymentId: 'payment-001',
    bookingId: 'booking-001',
    invoiceNumber: 'INV-20240110-00001',
    touristInfo: {
      name: 'John Smith',
      email: 'john.smith@example.com',
      phone: '+14155551234',
    },
    items: [
      {
        description: 'AlUla Heritage Discovery - 2 persons',
        quantity: 2,
        unitPrice: 850,
        total: 1700,
      },
    ],
    subtotal: 1700,
    taxes: 0,
    total: 1700,
    currency: Currency.SAR,
    issuedAt: new Date('2024-01-10'),
  },
  {
    id: 'invoice-002',
    paymentId: 'payment-002',
    bookingId: 'booking-003',
    invoiceNumber: 'INV-20231201-00001',
    touristInfo: {
      name: 'Ahmed Ali',
      email: 'ahmed.ali@example.com',
      phone: '+966551234567',
    },
    items: [
      {
        description: 'Family Fun in Riyadh - 5 persons',
        quantity: 5,
        unitPrice: 400,
        total: 2000,
      },
    ],
    subtotal: 2000,
    taxes: 0,
    total: 2000,
    currency: Currency.SAR,
    issuedAt: new Date('2023-12-01'),
  },
];

/**
 * Mock tickets store
 */
export let mockTickets: Ticket[] = [
  {
    id: 'ticket-001',
    bookingId: 'booking-001',
    ticketNumber: 'TKT-ABC123-XY78',
    qrCode: 'data:image/png;base64,QR_CODE_DATA_1',
    touristName: 'John Smith',
    tripDetails: {
      tripId: 'trip-001',
      title: 'AlUla Heritage Discovery',
      destination: 'AlUla',
      duration: '8 hours',
    },
    tripDate: new Date('2024-02-15'),
    meetingPoint: {
      name: 'AlUla Visitor Center',
      address: 'AlUla Heritage Road, AlUla',
      time: '08:00',
    },
    status: TicketStatus.VALID,
    issuedAt: new Date('2024-01-10'),
  },
  {
    id: 'ticket-002',
    bookingId: 'booking-003',
    ticketNumber: 'TKT-DEF456-UV90',
    qrCode: 'data:image/png;base64,QR_CODE_DATA_2',
    touristName: 'Ahmed Ali',
    tripDetails: {
      tripId: 'trip-005',
      title: 'Family Fun in Riyadh',
      destination: 'Riyadh',
      duration: '6 hours',
    },
    tripDate: new Date('2023-12-15'),
    meetingPoint: {
      name: 'National Museum Main Entrance',
      address: 'King Abdul Aziz Historical Center, Riyadh',
      time: '10:00',
    },
    status: TicketStatus.USED,
    issuedAt: new Date('2023-12-01'),
  },
  {
    id: 'ticket-003',
    bookingId: 'booking-004',
    ticketNumber: 'TKT-GHI789-WX12',
    qrCode: 'data:image/png;base64,QR_CODE_DATA_3',
    touristName: 'Michael Brown',
    tripDetails: {
      tripId: 'trip-003',
      title: 'Empty Quarter Desert Adventure',
      destination: 'Empty Quarter',
      duration: '2 days',
    },
    tripDate: new Date('2024-03-05'),
    meetingPoint: {
      name: 'Shaybah Meeting Point',
      address: 'Shaybah Road, Eastern Province',
      time: '06:00',
    },
    status: TicketStatus.VALID,
    issuedAt: new Date('2024-01-15'),
  },
];

/**
 * Mock reviews store
 */
export let mockReviews: Review[] = [
  {
    id: 'review-001',
    touristId: 'tourist-001',
    tripId: 'trip-001',
    guideId: 'guide-001',
    rating: 5,
    title: 'Incredible AlUla Experience!',
    comment:
      'Ahmed was an exceptional guide! His knowledge of AlUla\'s history is remarkable. The tour was well-organized and we saw everything we wanted. Highly recommend!',
    images: ['https://example.com/reviews/review1-1.jpg'],
    createdAt: new Date('2023-11-20'),
    updatedAt: new Date('2023-11-20'),
    guideResponse: {
      comment: 'Thank you John! It was a pleasure showing you around AlUla. Hope to see you again!',
      respondedAt: new Date('2023-11-21'),
    },
  },
  {
    id: 'review-002',
    touristId: 'tourist-002',
    tripId: 'trip-002',
    guideId: 'guide-002',
    rating: 5,
    title: 'Best Food Tour Ever!',
    comment:
      'Fatima took us to amazing restaurants and hidden gems. The food was incredible and we learned so much about Saudi cuisine. A must-do in Jeddah!',
    images: [],
    createdAt: new Date('2023-10-15'),
    updatedAt: new Date('2023-10-15'),
  },
  {
    id: 'review-003',
    touristId: 'tourist-003',
    tripId: 'trip-005',
    guideId: 'guide-004',
    rating: 5,
    title: 'Perfect for Families',
    comment:
      'Sarah was wonderful with our kids! The tour was educational yet fun. Great pacing and the kids loved every activity. Will book again!',
    images: ['https://example.com/reviews/review3-1.jpg', 'https://example.com/reviews/review3-2.jpg'],
    createdAt: new Date('2023-12-16'),
    updatedAt: new Date('2023-12-16'),
  },
  {
    id: 'review-004',
    touristId: 'tourist-001',
    tripId: 'trip-003',
    guideId: 'guide-003',
    rating: 4,
    title: 'Amazing Desert Adventure',
    comment:
      'The Empty Quarter tour was breathtaking! Khalid is very professional and safety-conscious. Only giving 4 stars because the camping equipment could be more comfortable.',
    images: [],
    createdAt: new Date('2023-09-10'),
    updatedAt: new Date('2023-09-10'),
  },
];

/**
 * Mock notifications store
 */
export let mockNotifications: Notification[] = [
  {
    id: 'notification-001',
    userId: 'tourist-001',
    type: NotificationType.BOOKING_CONFIRMED,
    title: 'Booking Confirmed!',
    message: 'Your booking for AlUla Heritage Discovery has been confirmed. See you on Feb 15!',
    data: { bookingId: 'booking-001', tripId: 'trip-001' },
    isRead: true,
    createdAt: new Date('2024-01-10'),
  },
  {
    id: 'notification-002',
    userId: 'tourist-001',
    type: NotificationType.PAYMENT_RECEIVED,
    title: 'Payment Successful',
    message: 'Your payment of SAR 1,700 has been received. Invoice #INV-20240110-00001 is ready.',
    data: { paymentId: 'payment-001', invoiceNumber: 'INV-20240110-00001' },
    isRead: true,
    createdAt: new Date('2024-01-10'),
  },
  {
    id: 'notification-003',
    userId: 'tourist-001',
    type: NotificationType.TRIP_REMINDER,
    title: 'Trip Reminder',
    message: 'Your trip to AlUla is in 5 days! Don\'t forget to check your ticket details.',
    data: { bookingId: 'booking-001', tripId: 'trip-001' },
    isRead: false,
    createdAt: new Date('2024-02-10'),
  },
  {
    id: 'notification-004',
    userId: 'tourist-002',
    type: NotificationType.BOOKING_CANCELLED,
    title: 'Booking Cancelled',
    message: 'Your booking #WJT-MNO345 has been cancelled. Refund is being processed.',
    data: { bookingId: 'booking-005' },
    isRead: false,
    createdAt: new Date('2024-01-08'),
  },
  {
    id: 'notification-005',
    userId: 'tourist-003',
    type: NotificationType.REVIEW_RESPONSE,
    title: 'Guide Responded to Your Review',
    message: 'Sarah has responded to your review. Click to see her response.',
    data: { reviewId: 'review-003' },
    isRead: false,
    createdAt: new Date('2023-12-17'),
  },
];

/**
 * Mock payment methods store (saved cards)
 */
export let mockPaymentMethods: PaymentMethod[] = [
  {
    id: 'pm-001',
    touristId: 'tourist-001',
    type: PaymentMethodType.CARD,
    lastFourDigits: '4242',
    expiryDate: '12/25',
    isDefault: true,
    cardholderName: 'John Smith',
    createdAt: new Date('2023-06-15'),
  },
  {
    id: 'pm-002',
    touristId: 'tourist-002',
    type: PaymentMethodType.MADA,
    lastFourDigits: '5678',
    expiryDate: '06/26',
    isDefault: true,
    cardholderName: 'Marie Dupont',
    createdAt: new Date('2023-08-20'),
  },
];

// Payment functions
export function getMockPayments(): Payment[] {
  return [...mockPayments];
}

export function getMockPaymentById(id: string): Payment | undefined {
  return mockPayments.find((p) => p.id === id);
}

export function getMockPaymentByBookingId(bookingId: string): Payment | undefined {
  return mockPayments.find((p) => p.bookingId === bookingId);
}

export function addMockPayment(payment: Payment): void {
  mockPayments.push(payment);
}

export function updateMockPayment(id: string, updates: Partial<Payment>): Payment | undefined {
  const index = mockPayments.findIndex((p) => p.id === id);
  if (index === -1) return undefined;
  mockPayments[index] = { ...mockPayments[index], ...updates, updatedAt: new Date() };
  return mockPayments[index];
}

// Invoice functions
export function getMockInvoices(): Invoice[] {
  return [...mockInvoices];
}

export function getMockInvoiceById(id: string): Invoice | undefined {
  return mockInvoices.find((i) => i.id === id);
}

export function getMockInvoiceByNumber(invoiceNumber: string): Invoice | undefined {
  return mockInvoices.find((i) => i.invoiceNumber === invoiceNumber);
}

export function getMockInvoiceByPaymentId(paymentId: string): Invoice | undefined {
  return mockInvoices.find((i) => i.paymentId === paymentId);
}

export function addMockInvoice(invoice: Invoice): void {
  mockInvoices.push(invoice);
}

// Ticket functions
export function getMockTickets(): Ticket[] {
  return [...mockTickets];
}

export function getMockTicketById(id: string): Ticket | undefined {
  return mockTickets.find((t) => t.id === id);
}

export function getMockTicketByNumber(ticketNumber: string): Ticket | undefined {
  return mockTickets.find((t) => t.ticketNumber === ticketNumber);
}

export function getMockTicketByBookingId(bookingId: string): Ticket | undefined {
  return mockTickets.find((t) => t.bookingId === bookingId);
}

export function getMockTicketsByTouristId(touristId: string): Ticket[] {
  // This would need to be joined with bookings in a real implementation
  return mockTickets;
}

export function addMockTicket(ticket: Ticket): void {
  mockTickets.push(ticket);
}

export function updateMockTicket(id: string, updates: Partial<Ticket>): Ticket | undefined {
  const index = mockTickets.findIndex((t) => t.id === id);
  if (index === -1) return undefined;
  mockTickets[index] = { ...mockTickets[index], ...updates };
  return mockTickets[index];
}

// Review functions
export function getMockReviews(): Review[] {
  return [...mockReviews];
}

export function getMockReviewById(id: string): Review | undefined {
  return mockReviews.find((r) => r.id === id);
}

export function getMockReviewsByTourist(touristId: string): Review[] {
  return mockReviews.filter((r) => r.touristId === touristId);
}

export function getMockReviewsByTrip(tripId: string): Review[] {
  return mockReviews.filter((r) => r.tripId === tripId);
}

export function getMockReviewsByGuide(guideId: string): Review[] {
  return mockReviews.filter((r) => r.guideId === guideId);
}

export function addMockReview(review: Review): void {
  mockReviews.push(review);
}

export function updateMockReview(id: string, updates: Partial<Review>): Review | undefined {
  const index = mockReviews.findIndex((r) => r.id === id);
  if (index === -1) return undefined;
  mockReviews[index] = { ...mockReviews[index], ...updates, updatedAt: new Date() };
  return mockReviews[index];
}

export function deleteMockReview(id: string): boolean {
  const index = mockReviews.findIndex((r) => r.id === id);
  if (index === -1) return false;
  mockReviews.splice(index, 1);
  return true;
}

// Notification functions
export function getMockNotifications(): Notification[] {
  return [...mockNotifications];
}

export function getMockNotificationById(id: string): Notification | undefined {
  return mockNotifications.find((n) => n.id === id);
}

export function getMockNotificationsByUser(userId: string): Notification[] {
  return mockNotifications.filter((n) => n.userId === userId);
}

export function addMockNotification(notification: Notification): void {
  mockNotifications.push(notification);
}

export function updateMockNotification(id: string, updates: Partial<Notification>): Notification | undefined {
  const index = mockNotifications.findIndex((n) => n.id === id);
  if (index === -1) return undefined;
  mockNotifications[index] = { ...mockNotifications[index], ...updates };
  return mockNotifications[index];
}

// Payment Method functions
export function getMockPaymentMethods(): PaymentMethod[] {
  return [...mockPaymentMethods];
}

export function getMockPaymentMethodById(id: string): PaymentMethod | undefined {
  return mockPaymentMethods.find((pm) => pm.id === id);
}

export function getMockPaymentMethodsByTourist(touristId: string): PaymentMethod[] {
  return mockPaymentMethods.filter((pm) => pm.touristId === touristId);
}

export function addMockPaymentMethod(paymentMethod: PaymentMethod): void {
  mockPaymentMethods.push(paymentMethod);
}

export function updateMockPaymentMethod(id: string, updates: Partial<PaymentMethod>): PaymentMethod | undefined {
  const index = mockPaymentMethods.findIndex((pm) => pm.id === id);
  if (index === -1) return undefined;
  mockPaymentMethods[index] = { ...mockPaymentMethods[index], ...updates };
  return mockPaymentMethods[index];
}

export function deleteMockPaymentMethod(id: string): boolean {
  const index = mockPaymentMethods.findIndex((pm) => pm.id === id);
  if (index === -1) return false;
  mockPaymentMethods.splice(index, 1);
  return true;
}

// Reset notification store (for testing)
export function resetMockNotifications(): void {
  mockNotifications = [];
}

// Reset all stores (for testing)
export function resetAllMockStores(): void {
  mockPayments = [];
  mockInvoices = [];
  mockTickets = [];
  mockReviews = [];
  mockNotifications = [];
  mockPaymentMethods = [];
}
