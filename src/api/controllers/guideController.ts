import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types/responses';
import * as guideProfileService from '../../services/guide/profileService';
import * as guideTripService from '../../services/guide/tripManagementService';
import * as guideBookingService from '../../services/guide/bookingManagementService';
import * as guideEarningsService from '../../services/guide/earningsService';
import * as guidePayoutService from '../../services/guide/payoutService';
import * as guideAvailabilityService from '../../services/guide/availabilityService';
import * as guideReviewService from '../../services/guide/reviewManagementService';
import * as guideDashboardService from '../../services/guide/dashboardService';
import * as guideNotificationService from '../../services/guide/notificationService';

// Profile endpoints
export async function getProfile(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const profile = await guideProfileService.getGuideProfile(guideId);

  res.json({
    success: true,
    data: profile,
  });
}

export async function updateProfile(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const profileData = req.body;

  const profile = await guideProfileService.updateGuideProfile(guideId, profileData);

  res.json({
    success: true,
    data: profile,
  });
}

// Upload endpoints
export async function uploadProfileImage(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const file = req.file;

  if (!file) {
    res.status(400).json({
      success: false,
      error: { message: 'No file uploaded', code: 'NO_FILE' },
    });
    return;
  }

  // Return file path (in production, upload to cloud storage and return URL)
  const imageUrl = `/uploads/${file.filename}`;

  res.json({
    success: true,
    data: { url: imageUrl },
  });
}

export async function uploadCoverImage(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const file = req.file;

  if (!file) {
    res.status(400).json({
      success: false,
      error: { message: 'No file uploaded', code: 'NO_FILE' },
    });
    return;
  }

  // Return file path (in production, upload to cloud storage and return URL)
  const imageUrl = `/uploads/${file.filename}`;

  res.json({
    success: true,
    data: { url: imageUrl },
  });
}

export async function submitVerification(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const files = req.files as any[];

  if (!files || files.length === 0) {
    res.status(400).json({
      success: false,
      error: { message: 'No files uploaded', code: 'NO_FILES' },
    });
    return;
  }

  // Return file paths
  const documentUrls = files.map(file => `/uploads/${file.filename}`);

  res.json({
    success: true,
    data: { message: 'Verification documents submitted', documents: documentUrls },
  });
}


// Trip endpoints
export async function getTrips(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const filters = {
    status: req.query.status as any,
    destination: req.query.destination as string,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const trips = await guideTripService.getMyTrips(guideId, filters);

  res.json({
    success: true,
    data: trips,
  });
}

export async function createTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const trip = await guideTripService.createTrip(guideId, req.body);

  res.status(201).json({
    success: true,
    data: trip,
  });
}

export async function updateTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;
  const trip = await guideTripService.updateTrip(guideId, id, req.body);

  res.json({
    success: true,
    data: trip,
  });
}

export async function deleteTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;
  await guideTripService.deleteTrip(guideId, id);

  res.json({
    success: true,
    data: { message: 'Trip deleted successfully' },
  });
}

export async function publishTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;
  const trip = await guideTripService.publishTrip(guideId, id);

  res.json({
    success: true,
    data: trip,
  });
}

export async function unpublishTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;
  const trip = await guideTripService.unpublishTrip(guideId, id);

  res.json({
    success: true,
    data: trip,
  });
}

// Booking endpoints
export async function getBookings(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const filters = {
    status: req.query.status as string,
    dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
    dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const bookings = await guideBookingService.getMyBookings(guideId, filters);

  res.json({
    success: true,
    data: bookings,
  });
}

export async function confirmBooking(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;

  const booking = await guideBookingService.confirmBooking(guideId, id);

  res.json({
    success: true,
    data: booking,
  });
}

export async function rejectBooking(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const booking = await guideBookingService.rejectBooking(guideId, id, reason || 'Rejected by guide');

  res.json({
    success: true,
    data: booking,
  });
}

export async function completeBooking(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;

  const booking = await guideBookingService.markBookingCompleted(guideId, id);

  res.json({
    success: true,
    data: booking,
  });
}

// Earnings endpoints
export async function getEarnings(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const dateRange = req.query.dateFrom && req.query.dateTo
    ? {
      from: new Date(req.query.dateFrom as string),
      to: new Date(req.query.dateTo as string),
    }
    : undefined;

  const transactions = await guideEarningsService.getEarningsHistory(guideId, dateRange);

  res.json({
    success: true,
    data: transactions,
  });
}

export async function getEarningsSummary(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;

  const summary = await guideEarningsService.getEarningsSummary(guideId);

  res.json({
    success: true,
    data: summary,
  });
}

// Withdrawal endpoints
export async function createWithdrawal(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { amount } = req.body;

  const withdrawal = await guidePayoutService.requestWithdrawal(guideId, amount);

  res.status(201).json({
    success: true,
    data: withdrawal,
  });
}

export async function getWithdrawals(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;

  const withdrawals = await guidePayoutService.getWithdrawalHistory(guideId);

  res.json({
    success: true,
    data: withdrawals,
  });
}

// Transaction endpoints
export async function getTransactions(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const page = req.query.page ? Number(req.query.page) : 1;
  const limit = req.query.limit ? Number(req.query.limit) : 20;

  const transactions = await guideEarningsService.getEarningsHistory(guideId, undefined);

  res.json({
    success: true,
    data: transactions,
  });
}

export async function cancelWithdrawal(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;

  // TODO: Implement actual service method
  res.json({
    success: true,
    data: { message: 'Withdrawal cancelled' },
  });
}


// Availability endpoints
export async function getAvailability(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const date = new Date();

  const availability = await guideAvailabilityService.getAvailability(guideId, date);

  res.json({
    success: true,
    data: availability,
  });
}

export async function updateAvailability(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const scheduleData = req.body;

  await guideAvailabilityService.setWeeklyAvailability(guideId, scheduleData);

  res.json({
    success: true,
    data: { message: 'Availability updated successfully' },
  });
}

// Review endpoints
export async function getReviews(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;

  const reviews = await guideReviewService.getMyReviews(guideId);

  res.json({
    success: true,
    data: reviews,
  });
}

export async function respondToReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;
  const { comment } = req.body;

  await guideReviewService.respondToReview(guideId, id, comment);

  res.json({
    success: true,
    data: { message: 'Response added to review' },
  });
}


// Dashboard endpoints
export async function getDashboard(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;

  const dashboard = await guideDashboardService.getDashboardStats(guideId);

  res.json({
    success: true,
    data: dashboard,
  });
}

// Notification endpoints
export async function getNotifications(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;

  const notifications = await guideNotificationService.getNotifications(guideId);

  res.json({
    success: true,
    data: notifications,
  });
}

export async function markNotificationRead(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;

  await guideNotificationService.markAsRead(guideId, id);

  res.json({
    success: true,
    data: { message: 'Notification marked as read' },
  });
}

// Bank Account endpoints
export async function getBankAccounts(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;

  // TODO: Implement actual service when available
  // const bankAccounts = await guideBankAccountService.getBankAccounts(guideId);

  // Temporary mock response
  res.json({
    success: true,
    data: [],
  });
}

export async function addBankAccount(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { iban, bankName, accountHolderName, isDefault } = req.body;

  // TODO: Implement actual service when available
  const mockBankAccount = {
    id: 'bank_' + Date.now(),
    guideId,
    iban,
    bankName,
    accountHolderName,
    isDefault: isDefault || false,
    createdAt: new Date(),
  };

  res.status(201).json({
    success: true,
    data: mockBankAccount,
  });
}

export async function setDefaultBankAccount(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;

  // TODO: Implement actual service when available
  res.json({
    success: true,
    data: { message: 'Default bank account updated' },
  });
}

export async function deleteBankAccount(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;

  // TODO: Implement actual service when available
  res.json({
    success: true,
    data: { message: 'Bank account deleted' },
  });
}

