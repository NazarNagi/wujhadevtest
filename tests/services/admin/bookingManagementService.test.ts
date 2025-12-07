/**
 * Booking Management Service Tests
 */

import * as BookingManagementService from '../../../src/services/admin/bookingManagementService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockBookings, addMockBooking } from '../../../src/repositories/mockData/bookings';
import { resetMockNotifications, getMockNotifications, resetAllMockStores, addMockPayment, getMockPaymentByBookingId } from '../../../src/repositories/mockData/stores';
import { NotificationType, BookingStatus, BookingType, Currency, PaymentStatus, PaymentMethodType } from '../../../src/types/enums';

describe('Booking Management Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockBookings();
    resetMockNotifications();
    resetAllMockStores();

    // Add a test booking with a completed payment for refund tests
    addMockBooking({
      id: 'booking-test-001',
      bookingReference: 'WJ-TEST-001',
      tripId: 'trip-001',
      guideId: 'guide-001',
      touristId: 'tourist-001',
      bookingType: BookingType.TRIP,
      numberOfPeople: 2,
      totalPrice: 1000,
      currency: Currency.SAR,
      status: BookingStatus.CONFIRMED,
      bookingDate: new Date(),
      tripDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    addMockPayment({
      id: 'payment-test-001',
      bookingId: 'booking-test-001',
      amount: 1000,
      currency: Currency.SAR,
      method: PaymentMethodType.CARD,
      status: PaymentStatus.COMPLETED,
      transactionId: 'TXN-TEST-001',
      paidAt: new Date(),
      invoiceNumber: 'INV-TEST-001',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Login admin to get valid admin ID
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('getAllBookings', () => {
    it('should return list of bookings', async () => {
      const result = await BookingManagementService.getAllBookings(adminId);

      expect(result.data).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter bookings by status', async () => {
      const result = await BookingManagementService.getAllBookings(adminId, {
        status: BookingStatus.CONFIRMED,
      });

      expect(result.data.every((b) => b.status === BookingStatus.CONFIRMED)).toBe(true);
    });

    it('should search bookings by reference', async () => {
      const result = await BookingManagementService.getAllBookings(adminId, {
        search: 'WJ-TEST',
      });

      expect(result.data.length).toBeGreaterThan(0);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        BookingManagementService.getAllBookings('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getAdminBookingDetails', () => {
    it('should return detailed booking information', async () => {
      const details = await BookingManagementService.getAdminBookingDetails(adminId, 'booking-test-001');

      expect(details.id).toBe('booking-test-001');
      expect(details.bookingReference).toBeDefined();
      expect(details.touristName).toBeDefined();
    });

    it('should throw error for non-existent booking', async () => {
      await expect(
        BookingManagementService.getAdminBookingDetails(adminId, 'non-existent-booking')
      ).rejects.toThrow('Booking not found');
    });
  });

  describe('cancelBookingByAdmin', () => {
    it('should cancel a booking', async () => {
      const result = await BookingManagementService.cancelBookingByAdmin(
        adminId,
        'booking-test-001',
        {
          reason: 'Fraudulent booking detected',
          processRefund: false,
        }
      );

      expect(result.booking.status).toBe(BookingStatus.CANCELLED);
      expect(result.cancelledAt).toBeDefined();
    });

    it('should cancel a booking with refund', async () => {
      const result = await BookingManagementService.cancelBookingByAdmin(
        adminId,
        'booking-test-001',
        {
          reason: 'Cancelled due to safety concerns',
          processRefund: true,
          refundPercentage: 100,
        }
      );

      expect(result.booking.status).toBe(BookingStatus.CANCELLED);
      expect(result.refundInitiated).toBe(true);
      expect(result.refundAmount).toBeDefined();
    });

    it('should create audit log when cancelling', async () => {
      await BookingManagementService.cancelBookingByAdmin(
        adminId,
        'booking-test-001',
        {
          reason: 'Test cancellation',
          processRefund: false,
        }
      );

      const auditLogs = getMockAuditLogs();
      const cancelLog = auditLogs.find(
        (l) => l.action === 'cancel_booking' && l.targetId === 'booking-test-001'
      );
      expect(cancelLog).toBeDefined();
    });

    it('should send notification when cancelling', async () => {
      await BookingManagementService.cancelBookingByAdmin(
        adminId,
        'booking-test-001',
        {
          reason: 'Test cancellation',
          processRefund: false,
        }
      );

      const notifications = getMockNotifications();
      const cancelNotification = notifications.find(
        (n) => n.type === NotificationType.BOOKING_CANCELLED_BY_ADMIN
      );
      expect(cancelNotification).toBeDefined();
    });

    it('should throw error when cancelling without reason', async () => {
      await expect(
        BookingManagementService.cancelBookingByAdmin(adminId, 'booking-test-001', {
          reason: '',
          processRefund: false,
        })
      ).rejects.toThrow('Cancellation reason is required');
    });

    it('should throw error when cancelling already cancelled booking', async () => {
      // First cancel the booking
      await BookingManagementService.cancelBookingByAdmin(
        adminId,
        'booking-test-001',
        {
          reason: 'First cancellation',
          processRefund: false,
        }
      );

      // Then try to cancel again
      await expect(
        BookingManagementService.cancelBookingByAdmin(adminId, 'booking-test-001', {
          reason: 'Second cancellation',
          processRefund: false,
        })
      ).rejects.toThrow('Booking is already cancelled');
    });
  });

  describe('processRefund', () => {
    it('should process a refund', async () => {
      const result = await BookingManagementService.processRefund(
        adminId,
        'booking-test-001',
        {
          amount: 500,
          notes: 'Partial refund due to service issue',
        }
      );

      expect(result.bookingId).toBe('booking-test-001');
      expect(result.refundAmount).toBe(500);
      expect(result.status).toBe('processed');
      expect(result.processedBy).toBe(adminId);
    });

    it('should create audit log when processing refund', async () => {
      await BookingManagementService.processRefund(
        adminId,
        'booking-test-001',
        {
          amount: 500,
        }
      );

      const auditLogs = getMockAuditLogs();
      const refundLog = auditLogs.find(
        (l) => l.action === 'process_refund' && l.targetId === 'booking-test-001'
      );
      expect(refundLog).toBeDefined();
    });

    it('should send notification when processing refund', async () => {
      await BookingManagementService.processRefund(
        adminId,
        'booking-test-001',
        {
          amount: 500,
        }
      );

      const notifications = getMockNotifications();
      const refundNotification = notifications.find(
        (n) => n.type === NotificationType.REFUND_PROCESSED
      );
      expect(refundNotification).toBeDefined();
    });

    it('should throw error when refund amount exceeds original', async () => {
      await expect(
        BookingManagementService.processRefund(adminId, 'booking-test-001', {
          amount: 999999,
        })
      ).rejects.toThrow('Refund amount cannot exceed original amount');
    });

    it('should throw error for non-existent booking', async () => {
      await expect(
        BookingManagementService.processRefund(adminId, 'non-existent', {
          amount: 100,
        })
      ).rejects.toThrow('Booking not found');
    });
  });

  describe('getBookingStats', () => {
    it('should return booking statistics', async () => {
      const stats = await BookingManagementService.getBookingStats(adminId);

      expect(stats.total).toBeDefined();
      expect(stats.pending).toBeDefined();
      expect(stats.confirmed).toBeDefined();
      expect(stats.completed).toBeDefined();
      expect(stats.cancelled).toBeDefined();
      expect(stats.today).toBeDefined();
      expect(stats.thisWeek).toBeDefined();
      expect(stats.totalRevenue).toBeDefined();
    });
  });
});
