import { Router } from 'express';
import { asyncHandler, authenticate, requireRole } from '../middleware';
import * as adminController from '../controllers/adminController';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireRole('admin'));

// Guide Approval routes
router.get('/guides/pending', asyncHandler(adminController.getPendingGuides));
router.get('/guides/:id', asyncHandler(adminController.getGuideById));
router.post('/guides/:id/approve', asyncHandler(adminController.approveGuide));
router.post('/guides/:id/reject', asyncHandler(adminController.rejectGuide));

// Guide Management routes
router.get('/guides', asyncHandler(adminController.getAllGuides));
router.put('/guides/:id/suspend', asyncHandler(adminController.suspendGuide));
router.put('/guides/:id/activate', asyncHandler(adminController.activateGuide));
router.delete('/guides/:id', asyncHandler(adminController.deleteGuide));

// Tourist Management routes
router.get('/tourists', asyncHandler(adminController.getAllTourists));
router.get('/tourists/:id', asyncHandler(adminController.getTouristById));
router.put('/tourists/:id/suspend', asyncHandler(adminController.suspendTourist));
router.put('/tourists/:id/activate', asyncHandler(adminController.activateTourist));
router.delete('/tourists/:id', asyncHandler(adminController.deleteTourist));

// Trip Management routes
router.get('/trips', asyncHandler(adminController.getAllTrips));
router.get('/trips/:id', asyncHandler(adminController.getTripById));
router.put('/trips/:id/suspend', asyncHandler(adminController.suspendTrip));
router.put('/trips/:id/activate', asyncHandler(adminController.activateTrip));
router.put('/trips/:id/feature', asyncHandler(adminController.featureTrip));
router.delete('/trips/:id', asyncHandler(adminController.deleteTrip));

// Booking Management routes
router.get('/bookings', asyncHandler(adminController.getAllBookings));
router.get('/bookings/:id', asyncHandler(adminController.getBookingById));
router.put('/bookings/:id/cancel', asyncHandler(adminController.cancelBooking));
router.post('/bookings/:id/refund', asyncHandler(adminController.refundBooking));

// Withdrawal Management routes
router.get('/withdrawals/pending', asyncHandler(adminController.getPendingWithdrawals));
router.get('/withdrawals/:id', asyncHandler(adminController.getWithdrawalById));
router.post('/withdrawals/:id/approve', asyncHandler(adminController.approveWithdrawal));
router.post('/withdrawals/:id/reject', asyncHandler(adminController.rejectWithdrawal));

// Review Moderation routes
router.get('/reviews', asyncHandler(adminController.getAllReviews));
router.get('/reviews/reported', asyncHandler(adminController.getReportedReviews));
router.put('/reviews/:id/hide', asyncHandler(adminController.hideReview));
router.put('/reviews/:id/unhide', asyncHandler(adminController.unhideReview));
router.delete('/reviews/:id', asyncHandler(adminController.deleteReview));

// Dashboard & Analytics routes
router.get('/dashboard', asyncHandler(adminController.getDashboard));
router.get('/dashboard/summary', asyncHandler(adminController.getDashboardSummary));
router.get('/analytics/revenue', asyncHandler(adminController.getRevenueAnalytics));
router.get('/analytics/bookings', asyncHandler(adminController.getBookingAnalytics));
router.get('/analytics/users', asyncHandler(adminController.getUserAnalytics));
router.get('/analytics/guides', asyncHandler(adminController.getGuideAnalytics));
router.get('/analytics/trips', asyncHandler(adminController.getTripAnalytics));

export default router;
