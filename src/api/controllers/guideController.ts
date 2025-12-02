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
