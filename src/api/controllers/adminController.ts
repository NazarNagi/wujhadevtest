import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types/responses';
import * as guideApprovalService from '../../services/admin/guideApprovalService';
import * as guideManagementService from '../../services/admin/guideManagementService';
import * as touristManagementService from '../../services/admin/touristManagementService';
import * as tripManagementService from '../../services/admin/tripManagementService';
import * as bookingManagementService from '../../services/admin/bookingManagementService';
import * as withdrawalService from '../../services/admin/withdrawalService';
import * as reviewModerationService from '../../services/admin/reviewModerationService';
import * as dashboardService from '../../services/admin/dashboardService';

// Guide Approval endpoints
export async function getPendingGuides(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;

  const guides = await guideApprovalService.getGuideApplications(adminId, { status: 'PENDING' as any });

  res.json({
    success: true,
    data: guides,
  });
}

export async function getGuideById(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const guide = await guideApprovalService.getGuideApplicationDetails(adminId, id);

  res.json({
    success: true,
    data: guide,
  });
}

export async function approveGuide(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { notes } = req.body;

  const result = await guideApprovalService.approveGuide(adminId, id, notes);

  res.json({
    success: true,
    data: result,
  });
}

export async function rejectGuide(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await guideApprovalService.rejectGuide(adminId, id, reason || 'Application rejected');

  res.json({
    success: true,
    data: result,
  });
}

// Guide Management endpoints
export async function getAllGuides(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const filters = {
    status: req.query.status as any,
    search: req.query.search as string,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const guides = await guideManagementService.getGuides(adminId, filters);

  res.json({
    success: true,
    data: guides,
  });
}

export async function suspendGuide(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await guideManagementService.suspendGuide(adminId, id, reason || 'Account suspended');

  res.json({
    success: true,
    data: result,
  });
}

export async function activateGuide(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const result = await guideManagementService.reactivateGuide(adminId, id);

  res.json({
    success: true,
    data: result,
  });
}

export async function deleteGuide(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  await guideManagementService.deleteGuideAccount(adminId, id, reason || 'Account deleted by admin');

  res.json({
    success: true,
    data: { message: 'Guide deleted successfully' },
  });
}

// Tourist Management endpoints
export async function getAllTourists(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const filters = {
    search: req.query.search as string,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const tourists = await touristManagementService.getTourists(adminId, filters);

  res.json({
    success: true,
    data: tourists,
  });
}

export async function getTouristById(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const tourist = await touristManagementService.getTouristDetails(adminId, id);

  res.json({
    success: true,
    data: tourist,
  });
}

export async function suspendTourist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await touristManagementService.suspendTourist(adminId, id, reason || 'Account suspended');

  res.json({
    success: true,
    data: result,
  });
}

export async function activateTourist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const result = await touristManagementService.reactivateTourist(adminId, id);

  res.json({
    success: true,
    data: result,
  });
}

export async function deleteTourist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  await touristManagementService.deleteTouristAccount(adminId, id, reason || 'Account deleted by admin');

  res.json({
    success: true,
    data: { message: 'Tourist deleted successfully' },
  });
}

// Trip Management endpoints
export async function getAllTrips(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const filters = {
    status: req.query.status as any,
    guideId: req.query.guideId as string,
    destination: req.query.destination as string,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const trips = await tripManagementService.getAllTrips(adminId, filters);

  res.json({
    success: true,
    data: trips,
  });
}

export async function getTripById(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const trip = await tripManagementService.getAdminTripDetails(adminId, id);

  res.json({
    success: true,
    data: trip,
  });
}

export async function suspendTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await tripManagementService.suspendTrip(adminId, id, reason || 'Trip suspended');

  res.json({
    success: true,
    data: result,
  });
}

export async function activateTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const result = await tripManagementService.reactivateTrip(adminId, id);

  res.json({
    success: true,
    data: result,
  });
}

export async function featureTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { featured } = req.body;

  let result;
  if (featured !== false) {
    result = await tripManagementService.featureTrip(adminId, id);
  } else {
    result = await tripManagementService.unfeatureTrip(adminId, id);
  }

  res.json({
    success: true,
    data: result,
  });
}

export async function deleteTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  await tripManagementService.deleteTrip(adminId, id, reason || 'Trip deleted by admin');

  res.json({
    success: true,
    data: { message: 'Trip deleted successfully' },
  });
}

// Booking Management endpoints
export async function getAllBookings(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const filters = {
    status: req.query.status as any,
    dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
    dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const bookings = await bookingManagementService.getAllBookings(adminId, filters);

  res.json({
    success: true,
    data: bookings,
  });
}

export async function getBookingById(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const booking = await bookingManagementService.getAdminBookingDetails(adminId, id);

  res.json({
    success: true,
    data: booking,
  });
}

export async function cancelBooking(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await bookingManagementService.cancelBookingByAdmin(adminId, id, reason || 'Cancelled by admin');

  res.json({
    success: true,
    data: result,
  });
}

export async function refundBooking(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { amount, reason } = req.body;

  const result = await bookingManagementService.processRefund(adminId, id, reason || 'Refund processed by admin');

  res.json({
    success: true,
    data: result,
  });
}

// Withdrawal Management endpoints
export async function getPendingWithdrawals(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;

  const withdrawals = await withdrawalService.getWithdrawalRequests(adminId, { status: 'PENDING' as any });

  res.json({
    success: true,
    data: withdrawals,
  });
}

export async function getWithdrawalById(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const withdrawal = await withdrawalService.getWithdrawalDetails(adminId, id);

  res.json({
    success: true,
    data: withdrawal,
  });
}

export async function approveWithdrawal(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { notes } = req.body;

  const result = await withdrawalService.approveWithdrawal(adminId, id, notes);

  res.json({
    success: true,
    data: result,
  });
}

export async function rejectWithdrawal(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await withdrawalService.rejectWithdrawal(adminId, id, reason || 'Withdrawal rejected');

  res.json({
    success: true,
    data: result,
  });
}

// Review Moderation endpoints
export async function getAllReviews(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const filters = {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const reviews = await reviewModerationService.getAllReviews(adminId, filters);

  res.json({
    success: true,
    data: reviews,
  });
}

export async function getReportedReviews(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;

  const reviews = await reviewModerationService.getReportedReviews(adminId);

  res.json({
    success: true,
    data: reviews,
  });
}

export async function hideReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await reviewModerationService.hideReview(adminId, id, reason || 'Hidden by admin');

  res.json({
    success: true,
    data: result,
  });
}

export async function unhideReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;

  const result = await reviewModerationService.unhideReview(adminId, id);

  res.json({
    success: true,
    data: result,
  });
}

export async function deleteReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  await reviewModerationService.deleteReview(adminId, id, reason || 'Deleted by admin');

  res.json({
    success: true,
    data: { message: 'Review deleted successfully' },
  });
}

// Dashboard endpoints
export async function getDashboard(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;

  const dashboard = await dashboardService.getDashboardOverview(adminId);

  res.json({
    success: true,
    data: dashboard,
  });
}

export async function getDashboardSummary(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;

  const summary = await dashboardService.getDashboardSummary(adminId);

  res.json({
    success: true,
    data: summary,
  });
}

// Analytics endpoints
export async function getRevenueAnalytics(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const period = (req.query.period as string) || 'month';

  const analytics = await dashboardService.getRevenueAnalytics(adminId, period as any);

  res.json({
    success: true,
    data: analytics,
  });
}

export async function getBookingAnalytics(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const period = (req.query.period as string) || 'month';

  const analytics = await dashboardService.getBookingAnalytics(adminId, period as any);

  res.json({
    success: true,
    data: analytics,
  });
}

export async function getUserAnalytics(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const period = (req.query.period as string) || 'month';

  const analytics = await dashboardService.getUserGrowthAnalytics(adminId, period as any);

  res.json({
    success: true,
    data: analytics,
  });
}

export async function getGuideAnalytics(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const period = (req.query.period as string) || 'month';

  const analytics = await dashboardService.getTopPerformingGuides(adminId, period as any);

  res.json({
    success: true,
    data: analytics,
  });
}

export async function getTripAnalytics(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const adminId = req.user!.id;
  const period = (req.query.period as string) || 'month';

  const analytics = await dashboardService.getTopPerformingTrips(adminId, period as any);

  res.json({
    success: true,
    data: analytics,
  });
}
